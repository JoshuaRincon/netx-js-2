import NextAuth from 'next-auth';
import { authConfig } from './auth.config';
import Credentials from 'next-auth/providers/credentials';
import { z } from 'zod';
import postgres from 'postgres';
import type { User } from '@/app/lib/definitions';
import bcrypt from 'bcrypt';

const sql = postgres(process.env.POSTGRES_URL!, { ssl: 'require' });

async function getUser(email: string): Promise<User | undefined> {
  try {
    console.log('Fetching user with email:', email);
    const user = await sql<User[]>`SELECT * FROM users WHERE email=${email}`;
    console.log('User found:', user[0] ? 'Yes' : 'No');
    return user[0];
  } catch (error) {
    console.error('Failed to fetch user:', error);
    throw new Error('Failed to fetch user.');
  }
}

export const { handlers: { GET, POST }, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      async authorize(credentials) {
        console.log('Authorize called with credentials:', (credentials as any)?.email);
        const parsedCredentials = z
          .object({ email: z.string().email(), password: z.string().minLength(6) })
          .safeParse(credentials);

        if (parsedCredentials.success) {
          const { email, password } = parsedCredentials.data;
          const user = await getUser(email);
          if (!user) {
            console.log('User not found in database');
            return null;
          }
          const passwordsMatch = await bcrypt.compare(password, user.password);
          console.log('Passwords match:', passwordsMatch);
          if (passwordsMatch) return user;
        }

        console.log('Invalid credentials or validation failed');
        return null;
      },
    }),
  ],
});
