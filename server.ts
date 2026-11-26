import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

function isConfiguredSecret(val: string | undefined): val is string {
  if (!val) return false;
  const trimmed = val.trim();
  return (
    trimmed.length > 0 &&
    !trimmed.startsWith('MY_') &&
    trimmed !== 'undefined' &&
    trimmed !== 'null'
  );
}

function getAppBaseUrl(): string {
  const envUrl = process.env.APP_URL;
  if (isConfiguredSecret(envUrl)) {
    return envUrl.replace(/\/+$/, '');
  }
  return `http://localhost:${PORT}`;
}

function getOAuthCredentials(platform: 'facebook' | 'instagram') {
  if (platform === 'instagram') {
    const clientId = isConfiguredSecret(process.env.INSTAGRAM_APP_ID)
      ? process.env.INSTAGRAM_APP_ID
      : isConfiguredSecret(process.env.META_APP_ID)
      ? process.env.META_APP_ID
      : undefined;
    const clientSecret = isConfiguredSecret(process.env.INSTAGRAM_APP_SECRET)
      ? process.env.INSTAGRAM_APP_SECRET
      : isConfiguredSecret(process.env.META_APP_SECRET)
      ? process.env.META_APP_SECRET
      : undefined;
    return { clientId, clientSecret };
  }

  const clientId = isConfiguredSecret(process.env.FACEBOOK_APP_ID)
    ? process.env.FACEBOOK_APP_ID
    : isConfiguredSecret(process.env.META_APP_ID)
    ? process.env.META_APP_ID
    : undefined;
  const clientSecret = isConfiguredSecret(process.env.FACEBOOK_APP_SECRET)
    ? process.env.FACEBOOK_APP_SECRET
    : isConfiguredSecret(process.env.META_APP_SECRET)
    ? process.env.META_APP_SECRET
    : undefined;
  return { clientId, clientSecret };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/auth/meta/status', (_req: Request, res: Response) => {
    const fb = getOAuthCredentials('facebook');
    const ig = getOAuthCredentials('instagram');
    const baseUrl = getAppBaseUrl();
    res.json({
      facebookConfigured: Boolean(fb.clientId && fb.clientSecret),
      instagramConfigured: Boolean(ig.clientId && ig.clientSecret),
      callbackUrl: `${baseUrl}/auth/meta/callback`,
    });
  });

  app.get('/api/auth/meta/url', (req: Request, res: Response) => {
    const platform = req.query.platform === 'instagram' ? 'instagram' : 'facebook';
    const personaId = typeof req.query.personaId === 'string' ? req.query.personaId : 'alex';
    const { clientId, clientSecret } = getOAuthCredentials(platform);
    const redirectUri = `${getAppBaseUrl()}/auth/meta/callback`;

    if (!clientId || !clientSecret) {
      res.status(400).json({
        configured: false,
        platform,
        callbackUrl: redirectUri,
        error:
          platform === 'instagram'
            ? 'Instagram OAuth requires INSTAGRAM_APP_ID and INSTAGRAM_APP_SECRET (or META_APP_ID and META_APP_SECRET).'
            : 'Facebook OAuth requires META_APP_ID and META_APP_SECRET (or FACEBOOK_APP_ID and FACEBOOK_APP_SECRET).',
      });
      return;
    }

    const state = Buffer.from(JSON.stringify({ platform, personaId })).toString('base64url');

    if (platform === 'instagram') {
      const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        scope: 'instagram_business_basic',
        response_type: 'code',
        state,
      });
      res.json({
        configured: true,
        url: `https://www.instagram.com/oauth/authorize?${params.toString()}`,
      });
      return;
    }

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      scope: 'public_profile',
      response_type: 'code',
      state,
    });
    res.json({
      configured: true,
      url: `https://www.facebook.com/v21.0/dialog/oauth?${params.toString()}`,
    });
  });

  app.get(['/auth/meta/callback', '/auth/meta/callback/'], async (req: Request, res: Response) => {
    const errorParam = typeof req.query.error_description === 'string'
      ? req.query.error_description
      : typeof req.query.error === 'string'
      ? req.query.error
      : '';
    const code = typeof req.query.code === 'string' ? req.query.code : '';
    const stateRaw = typeof req.query.state === 'string' ? req.query.state : '';

    let platform: 'facebook' | 'instagram' = 'facebook';
    let personaId = 'alex';
    if (stateRaw) {
      try {
        const parsed = JSON.parse(Buffer.from(stateRaw, 'base64url').toString('utf8')) as {
          platform?: string;
          personaId?: string;
        };
        if (parsed.platform === 'instagram' || parsed.platform === 'facebook') {
          platform = parsed.platform;
        }
        if (parsed.personaId) {
          personaId = parsed.personaId;
        }
      } catch {
        // ignore invalid state parsing
      }
    }

    if (errorParam || !code) {
      const message = errorParam || 'Authorization was cancelled or missing an authorization code.';
      res.status(400).send(`
        <!DOCTYPE html>
        <html>
          <body style="font-family: sans-serif; padding: 24px; text-align: center;">
            <script>
              if (window.opener) {
                window.opener.postMessage({ type: 'OAUTH_META_ERROR', platform: ${JSON.stringify(platform)}, error: ${JSON.stringify(message)} }, '*');
                window.close();
              }
            </script>
            <p>${escapeHtml(message)}</p>
          </body>
        </html>
      `);
      return;
    }

    try {
      const { clientId, clientSecret } = getOAuthCredentials(platform);
      if (!clientId || !clientSecret) {
        throw new Error('Meta OAuth credentials are not configured on the server.');
      }

      const redirectUri = `${getAppBaseUrl()}/auth/meta/callback`;
      let profile: {
        id: string;
        name: string;
        handle: string;
        avatarUrl?: string;
        profileUrl?: string;
      };

      if (platform === 'instagram') {
        const form = new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          grant_type: 'authorization_code',
          redirect_uri: redirectUri,
          code,
        });
        const tokenResp = await fetch('https://api.instagram.com/oauth/access_token', {
          method: 'POST',
          body: form,
        });
        const tokenJson = (await tokenResp.json()) as {
          access_token?: string;
          user_id?: string;
          error_message?: string;
        };
        if (!tokenResp.ok || !tokenJson.access_token) {
          throw new Error(tokenJson.error_message || 'Failed to exchange Instagram code.');
        }

        const meResp = await fetch(
          `https://graph.instagram.com/me?fields=id,username,name,profile_picture_url&access_token=${encodeURIComponent(
            tokenJson.access_token
          )}`
        );
        const meJson = (await meResp.json()) as {
          id?: string;
          username?: string;
          name?: string;
          profile_picture_url?: string;
        };
        const username = meJson.username || `ig_${meJson.id || tokenJson.user_id || Date.now()}`;
        profile = {
          id: meJson.id || String(tokenJson.user_id || Date.now()),
          name: meJson.name || username,
          handle: username.startsWith('@') ? username : `@${username}`,
          avatarUrl: meJson.profile_picture_url,
          profileUrl: `https://instagram.com/${username.replace(/^@/, '')}`,
        };
      } else {
        const tokenParams = new URLSearchParams({
          client_id: clientId,
          redirect_uri: redirectUri,
          client_secret: clientSecret,
          code,
        });
        const tokenResp = await fetch(
          `https://graph.facebook.com/v21.0/oauth/access_token?${tokenParams.toString()}`
        );
        const tokenJson = (await tokenResp.json()) as {
          access_token?: string;
          error?: { message?: string };
        };
        if (!tokenResp.ok || !tokenJson.access_token) {
          throw new Error(tokenJson.error?.message || 'Failed to exchange Facebook code.');
        }

        const meResp = await fetch(
          `https://graph.facebook.com/v21.0/me?fields=id,name,picture.type(large)&access_token=${encodeURIComponent(
            tokenJson.access_token
          )}`
        );
        const meJson = (await meResp.json()) as {
          id?: string;
          name?: string;
          picture?: { data?: { url?: string } };
        };
        const fbName = meJson.name || 'Facebook User';
        const fbId = meJson.id || String(Date.now());
        profile = {
          id: fbId,
          name: fbName,
          handle: fbName,
          avatarUrl: meJson.picture?.data?.url,
          profileUrl: `https://facebook.com/${fbId}`,
        };
      }

      const payload = {
        type: 'OAUTH_META_SUCCESS',
        platform,
        personaId,
        profile,
      };

      res.send(`
        <!DOCTYPE html>
        <html>
          <body style="font-family: sans-serif; padding: 24px; text-align: center;">
            <script>
              if (window.opener) {
                window.opener.postMessage(${JSON.stringify(payload)}, '*');
                window.close();
              } else {
                window.location.href = '/';
              }
            </script>
            <p>Connected successfully! You can close this window.</p>
          </body>
        </html>
      `);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'OAuth connection failed.';
      res.status(500).send(`
        <!DOCTYPE html>
        <html>
          <body style="font-family: sans-serif; padding: 24px; text-align: center;">
            <script>
              if (window.opener) {
                window.opener.postMessage({ type: 'OAUTH_META_ERROR', platform: ${JSON.stringify(platform)}, error: ${JSON.stringify(message)} }, '*');
                window.close();
              }
            </script>
            <p>${escapeHtml(message)}</p>
          </body>
        </html>
      `);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Bestie & Bestu server running on http://${HOST}:${PORT}`);
  });
}

startServer();
