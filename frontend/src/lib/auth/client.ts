import { authServiceRequest } from '@/lib/authService';
import { userServiceRequest } from '@/lib/userService';
import CredentialsProvider from 'next-auth/providers/credentials';
import type { NextAuthOptions, Session } from 'next-auth';
import type { JWT } from 'next-auth/jwt';


interface AuthorizedUser {
  id: string;
  email: string;
  name: string;
}

interface ExtendedJwt extends JWT {
  id?: string;
  email?: string;
  name?: string;
}

export const clientAuthOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: 'otp',
      name: 'Email OTP',
      credentials: {
        email: { label: 'Email', type: 'email' },
        code: { label: 'Code', type: 'text' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.code) return null;

        const email = credentials.email.trim().toLowerCase();
        const result = await authServiceRequest('/api/auth/otp/verify', { email, code: credentials.code });
        if (result.status !== 204) return null;

        const response = await userServiceRequest('/api/user/resolve', 'POST', { email });
        if (!response.ok) return null;
        const user: unknown = await response.json().catch(() => null);
        if (!user || typeof user !== 'object' || !('id' in user) || !('email' in user)
          || (typeof user.id !== 'number' && typeof user.id !== 'string') || !user.id
          || typeof user.email !== 'string' || user.email.toLowerCase() !== email) return null;
        const data = 'data' in user ? user.data : null;
        const name = data && typeof data === 'object' && 'name' in data && typeof data.name === 'string' ? data.name : '';
        return { id: user.id.toString(), email: user.email, name } as AuthorizedUser;
      },
    }),
  ],

  session: { strategy: 'jwt', maxAge: 30 * 24 * 60 * 60 }, // 30 дней
  jwt: { maxAge: 30 * 24 * 60 * 60 },

  cookies: {
    sessionToken: {
      name: 'next-auth.client.session-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NEXTAUTH_URL?.startsWith('https://') ?? false,
      },
    },
  },

  callbacks: {
    async jwt({ token, user, trigger, session }) {
      const extendedToken = token as ExtendedJwt;

      if (user) {
        const authorizedUser = user as AuthorizedUser;
        extendedToken.id = authorizedUser.id;
        extendedToken.email = authorizedUser.email;
        extendedToken.name = authorizedUser.name;
      }

      // Поддержка обновления сессии 
      if (trigger === 'update' && session?.name) {
        extendedToken.name = session.name;
      }

      return extendedToken;
    },

    async session({ session, token }) {
      const extendedToken = token as ExtendedJwt;

      const userEmail =
        typeof extendedToken.email === 'string'
          ? extendedToken.email
          : typeof session.user?.email === 'string'
            ? session.user.email
            : undefined;

      const userName =
        typeof extendedToken.name === 'string'
          ? extendedToken.name
          : typeof session.user?.name === 'string'
            ? session.user.name
            : '';

      const updatedUser: Session['user'] = {
        ...session.user,
        id: extendedToken.id,
        email: userEmail,
        name: userName,
      };

      session.user = updatedUser;
      return session;
    },
  },
};