import passport from 'passport';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import { db } from '../db';
import { users } from '../db/schema/tables';
import { eq } from 'drizzle-orm';

passport.use(
  new JwtStrategy(
    {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET!,
    },
    async (jwtPayload, done) => {
      try {
        const userResults = await db
          .select()
          .from(users)
          .where(eq(users.id, jwtPayload.userId))
          .limit(1);

        if (userResults.length === 0) {
          return done(null, false);
        }

        const user = userResults[0];

        if (!user.isActive) {
          return done(null, false);
        }

        const { hash, ...safeUser } = user;
        return done(null, safeUser);
      } catch (err) {
        return done(err, false);
      }
    },
  ),
);
