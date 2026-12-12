import type { Permissions, Snowflake } from '../../globals.ts';
import type {
	APIApplication,
	APIGuild,
	APIUser,
	APIWebhook,
	ApplicationIntegrationType,
	OAuth2Scopes,
} from '../../payloads/v10/mod.ts';
import type { ExternalAuthType } from './partnerSdk.ts';

/**
 * @see {@link https://discord.com/developers/docs/topics/oauth2#get-current-bot-application-information}
 */
export type RESTGetAPIOAuth2CurrentApplicationResult = APIApplication;

/**
 * @see {@link https://discord.com/developers/docs/topics/oauth2#get-current-authorization-information}
 */
export interface RESTGetAPIOAuth2CurrentAuthorizationResult {
	/**
	 * the current application
	 */
	application: Partial<APIApplication>;
	/**
	 * the scopes the user has authorized the application for
	 */
	scopes: OAuth2Scopes[];
	/**
	 * when the access token expires
	 */
	expires: string;
	/**
	 * the user who has authorized, if the user has authorized with the `identify` scope
	 */
	user?: APIUser;
}

/**
 * @see {@link https://discord.com/developers/docs/topics/oauth2#authorization-code-grant}
 */
export interface RESTOAuth2AuthorizationQuery {
	response_type: 'code';
	client_id: Snowflake;
	scope: string;
	redirect_uri?: string;
	state?: string;
	prompt?: 'consent' | 'none';
	/**
	 * The installation context for the authorization
	 *
	 * @remarks
	 * Only relevant when `scope` contains `applications.commands`.
	 * The application must be configured in the Developer Portal to support the provided `integration_type`.
	 * @see {@link https://docs.discord.com/developers/resources/application#installation-context}
	 */
	integration_type?: ApplicationIntegrationType;
	/**
	 * The PKCE code challenge, derived from the `code_verifier` that will be sent when exchanging the authorization code
	 *
	 * @see {@link https://datatracker.ietf.org/doc/html/rfc7636#section-4.2}
	 */
	code_challenge?: string;
	/**
	 * The method used to derive the `code_challenge` from the `code_verifier`
	 *
	 * @remarks Discord only supports `S256`
	 * @see {@link https://datatracker.ietf.org/doc/html/rfc7636#section-4.3}
	 */
	code_challenge_method?: 'S256';
}

/**
 * @see {@link https://discord.com/developers/docs/topics/oauth2#authorization-code-grant-token-revocation-example}
 */
export interface RESTPostOAuth2TokenRevocationQuery {
	token: string;
	token_type_hint?: 'access_token' | 'refresh_token';
}

/**
 * @see {@link https://discord.com/developers/docs/topics/oauth2#authorization-code-grant-redirect-url-example}
 */
export interface RESTPostOAuth2AuthorizationQueryResult {
	code: string;
	state?: string;
	/**
	 * The issuer identifier of the authorization server
	 *
	 * @see {@link https://docs.discord.com/developers/topics/oauth2#issuer-identification}
	 */
	iss: 'https://discord.com';
}

/**
 * @deprecated Use {@link RESTPostOAuth2AuthorizationQueryResult} instead
 */
export type RESTOAuth2AuthorizationQueryResult = RESTPostOAuth2AuthorizationQueryResult;

/**
 * @remarks
 * This endpoint requires either HTTP Basic authentication using `client_id:client_secret`,
 * or the `client_id` and `client_secret` must be provided in the form body.
 *
 * Alternatively, only the `client_id` may be provided in the form body, as long as a PKCE `code_verifier` is included.
 * @see {@link https://discord.com/developers/docs/topics/oauth2#authorization-code-grant-redirect-url-example}
 * @see {@link https://docs.discord.com/developers/topics/oauth2#shared-resources-oauth2-urls}
 */
export type RESTPostOAuth2AccessTokenURLEncodedData = {
	grant_type: 'authorization_code';
	code: string;
	redirect_uri?: string;
	/**
	 * The PKCE code verifier the `code_challenge` of the authorization request was derived from
	 *
	 * @remarks Required if the authorization request included a `code_challenge`, or if only the `client_id` is provided for client authentication
	 * @see {@link https://datatracker.ietf.org/doc/html/rfc7636#section-4.5}
	 */
	code_verifier?: string;
	/**
	 * The type of external identity provider of the provisional account to merge into the user's Discord account
	 *
	 * @remarks Must be provided together with `external_auth_token`
	 * @see {@link https://docs.discord.com/developers/discord-social-sdk/development-guides/provisional-accounts/merging-accounts#merging-provisional-accounts-for-servers}
	 */
	external_auth_type?: ExternalAuthType;
	/**
	 * The external identity token of the provisional account to merge into the user's Discord account
	 *
	 * @remarks
	 * Must be provided together with `external_auth_type`.
	 *
	 * For {@link ExternalAuthType.DiscordBotIssuedAccessToken}, this is the `access_token` returned by the bot token endpoint, not the `external_user_id`.
	 * @see {@link https://docs.discord.com/developers/discord-social-sdk/development-guides/provisional-accounts/merging-accounts#merging-provisional-accounts-for-servers}
	 */
	external_auth_token?: string;
} & (RESTOAuth2TokenOptionalClientCredentials | (RESTOAuth2TokenPublicClientCredentials & { code_verifier: string }));

export type RESTOAuth2TokenOptionalClientCredentials =
	{ client_id: Snowflake; client_secret: string } | { client_id?: never; client_secret?: never };

/**
 * Client authentication that only provides the `client_id` in the form body, without a `client_secret`
 * (the `none` token endpoint authentication method)
 *
 * @see {@link https://docs.discord.com/developers/topics/oauth2#shared-resources-oauth2-urls}
 */
export interface RESTOAuth2TokenPublicClientCredentials {
	client_id: Snowflake;
	client_secret?: never;
}

/**
 * @see {@link https://discord.com/developers/docs/topics/oauth2#authorization-code-grant-access-token-response}
 */
export interface RESTPostOAuth2AccessTokenResult {
	access_token: string;
	token_type: string;
	expires_in: number;
	refresh_token: string;
	scope: string;
}

/**
 * @remarks
 * This endpoint requires either HTTP Basic authentication using `client_id:client_secret`,
 * or the `client_id` and `client_secret` must be provided in the form body.
 *
 * Applications configured as public clients may instead only provide the `client_id` in the form body.
 * @see {@link https://discord.com/developers/docs/topics/oauth2#authorization-code-grant-refresh-token-exchange-example}
 * @see {@link https://docs.discord.com/developers/topics/oauth2#shared-resources-oauth2-urls}
 */
export type RESTPostOAuth2RefreshTokenURLEncodedData = {
	grant_type: 'refresh_token';
	refresh_token: string;
} & (RESTOAuth2TokenOptionalClientCredentials | RESTOAuth2TokenPublicClientCredentials);

export type RESTPostOAuth2RefreshTokenResult = RESTPostOAuth2AccessTokenResult;

/**
 * @see {@link https://discord.com/developers/docs/topics/oauth2#implicit-grant}
 */
export interface RESTOAuth2ImplicitAuthorizationQuery {
	response_type: 'token';
	client_id: Snowflake;
	scope: string;
	redirect_uri?: string;
	state?: string;
	prompt?: 'consent' | 'none';
}

/**
 * @see {@link https://discord.com/developers/docs/topics/oauth2#implicit-grant-redirect-url-example}
 */
export interface RESTOAuth2ImplicitAuthorizationURLFragmentResult {
	access_token: string;
	token_type: string;
	expires_in: number;
	scope: string;
	state?: string;
	/**
	 * The issuer identifier of the authorization server
	 *
	 * @see {@link https://docs.discord.com/developers/topics/oauth2#issuer-identification}
	 */
	iss: 'https://discord.com';
}

/**
 * @see {@link https://discord.com/developers/docs/topics/oauth2#client-credentials-grant}
 */
export interface RESTPostOAuth2ClientCredentialsURLEncodedData {
	grant_type: 'client_credentials';
	scope: string;
}

export type RESTPostOAuth2ClientCredentialsResult = Omit<RESTPostOAuth2AccessTokenResult, 'refresh_token'>;

/**
 * @see {@link https://discord.com/developers/docs/topics/oauth2#bot-authorization-flow-bot-auth-parameters}
 */
export interface RESTOAuth2BotAuthorizationQuery {
	/**
	 * Your app's client id
	 */
	client_id: Snowflake;
	/**
	 * Needs to include bot for the bot flow
	 */
	scope?:
		| `${OAuth2Scopes.Bot} ${string}`
		| `${OAuth2Scopes.Bot}`
		| `${string} ${OAuth2Scopes.Bot} ${string}`
		| `${string} ${OAuth2Scopes.Bot}`;
	/**
	 * The permissions you're requesting
	 *
	 * @see {@link https://discord.com/developers/docs/topics/permissions}
	 */
	permissions?: Permissions;
	/**
	 * Pre-fills the dropdown picker with a guild for the user
	 */
	guild_id?: Snowflake;
	/**
	 * `true` or `false`—disallows the user from changing the guild dropdown
	 */
	disable_guild_select?: boolean;
	/**
	 * The installation context for the authorization
	 *
	 * @see {@link https://docs.discord.com/developers/resources/application#application-object-application-integration-types}
	 */
	integration_type?: ApplicationIntegrationType;
}

/**
 * @see {@link https://discord.com/developers/docs/topics/oauth2#advanced-bot-authorization}
 */
export interface RESTOAuth2AdvancedBotAuthorizationQuery {
	client_id: Snowflake;
	/**
	 * This assumes you include the `bot` scope alongside others (like `identify` for example)
	 */
	scope:
		| `${OAuth2Scopes.Bot} ${string}`
		| `${OAuth2Scopes.Bot}`
		| `${string} ${OAuth2Scopes.Bot} ${string}`
		| `${string} ${OAuth2Scopes.Bot}`;
	/**
	 * The required permissions bitfield, stringified
	 */
	permissions?: Permissions;
	guild_id?: Snowflake;
	disable_guild_select?: boolean;
	response_type: string;
	redirect_uri?: string;
	integration_type?: ApplicationIntegrationType;
}

export interface RESTOAuth2AdvancedBotAuthorizationQueryResult {
	code: string;
	state?: string;
	/**
	 * The issuer identifier of the authorization server
	 *
	 * @see {@link https://docs.discord.com/developers/topics/oauth2#issuer-identification}
	 */
	iss: 'https://discord.com';
	guild_id: Snowflake;
	permissions: Permissions;
}

/**
 * @see {@link https://discord.com/developers/docs/topics/oauth2#advanced-bot-authorization-extended-bot-authorization-access-token-example}
 */
export interface RESTPostOAuth2AccessTokenWithBotAndGuildsScopeResult {
	access_token: string;
	token_type: string;
	expires_in: number;
	refresh_token: string;
	scope: string;
	guild: APIGuild;
}

/**
 * @see {@link https://discord.com/developers/docs/topics/oauth2#webhooks-webhook-token-response-example}
 */
export interface RESTPostOAuth2AccessTokenWithBotAndWebhookIncomingScopeResult {
	access_token: string;
	token_type: string;
	expires_in: number;
	refresh_token: string;
	scope: string;
	webhook: APIWebhook;
}

export type RESTPostOAuth2AccessTokenWithBotAndGuildsAndWebhookIncomingScopeResult =
	RESTPostOAuth2AccessTokenWithBotAndGuildsScopeResult &
		RESTPostOAuth2AccessTokenWithBotAndWebhookIncomingScopeResult;
