import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as FacebookStrategy } from 'passport-facebook';
import { config } from './env';
import { isUri } from 'valid-url';

// Kiểm tra thông tin đăng nhập OAuth
const hasGoogleCredentials = config.google.clientId && config.google.clientSecret;
const hasFacebookCredentials = config.facebook.appId && config.facebook.appSecret;

// Cấu hình Google OAuth
if (hasGoogleCredentials) {
  const googleCallbackUrl = `${config.apiUrl}/api/auth/google/callback`;
  if (!isUri(googleCallbackUrl)) {
    console.error(`❌ URL gọi lại Google không hợp lệ: ${googleCallbackUrl}`);
    process.exit(1);
  }
  console.log(`URL gọi lại Google: ${googleCallbackUrl}`);
  
  passport.use(
    new GoogleStrategy(
      {
        clientID: config.google.clientId!,
        clientSecret: config.google.clientSecret!,
        callbackURL: googleCallbackUrl,
      },
      (accessToken, refreshToken, profile, done) => {
        // Xử lý thông tin người dùng từ Google
        console.log('Google OAuth thành công:', profile);
        return done(null, profile);
      }
    )
  );
}

// Cấu hình Facebook OAuth
if (hasFacebookCredentials) {
  const facebookCallbackUrl = `${config.apiUrl}/api/auth/facebook/callback`;
  if (!isUri(facebookCallbackUrl)) {
    console.error(`❌ URL gọi lại Facebook không hợp lệ: ${facebookCallbackUrl}`);
    process.exit(1);
  }
  console.log(`URL gọi lại Facebook: ${facebookCallbackUrl}`);
  
  passport.use(
    new FacebookStrategy(
      {
        clientID: config.facebook.appId!,
        clientSecret: config.facebook.appSecret!,
        callbackURL: facebookCallbackUrl,
        profileFields: ['id', 'displayName', 'photos', 'email'],
      },
      (accessToken, refreshToken, profile, done) => {
        // Xử lý thông tin người dùng từ Facebook
        console.log('Facebook OAuth thành công:', profile);
        return done(null, profile);
      }
    )
  );
}