import { claimEquals } from "express-oauth2-jwt-bearer";
import { auth } from "express-oauth2-jwt-bearer";

export const checkJwt = auth({
    issuerBaseURL: `https://${process.env.AUTH_DOMAIN}/`,
    audience: process.env.AUTH_AUDIENCE,
});

export const optionalJWT = auth({
    issuerBaseURL: `https://${process.env.AUTH_DOMAIN}/`,
    audience: process.env.AUTH_AUDIENCE,
    authRequired: false,
});

export const isOwner = claimEquals('sub', process.env.OWNER_ID);