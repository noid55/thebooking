export interface User {
    sub: string         //username
    email: string
    nameid: string      //user's ID in database
    jti: string         //unique ID for this token
    iat: number         //issued at timestamp of creation
    exp: number         //expiration timestamp of token
    iss: string         //issuer of the token
    aud: string         //audience of the token
}