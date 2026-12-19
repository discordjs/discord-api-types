import type { Snowflake } from '../../globals.ts';

/**
 * @see {@link https://docs.discord.com/developers/discord-social-sdk/development-guides/provisional-accounts/identity-providers#external-auth-types}
 */
export enum ExternalAuthType {
	/**
	 * OpenID Connect ID token
	 */
	OIDC = 'OIDC',
	/**
	 * A Steam auth ticket for web generated with discord as the identity
	 */
	SteamSessionTicket = 'STEAM_SESSION_TICKET',
	/**
	 * Access token for Epic Online Services. Supports EOS Auth access tokens
	 */
	EpicOnlineServicesAccessToken = 'EPIC_ONLINE_SERVICES_ACCESS_TOKEN',
	/**
	 * ID token for Epic Online Services. Supports both EOS Auth + Connect ID tokens
	 */
	EpicOnlineServicesIdToken = 'EPIC_ONLINE_SERVICES_ID_TOKEN',
	/**
	 * Unity Services authentication ID token
	 */
	UnityServicesIdToken = 'UNITY_SERVICES_ID_TOKEN',
	/**
	 * Apple sign-in authentication ID token
	 */
	AppleIdToken = 'APPLE_ID_TOKEN',
	/**
	 * PlayStation Network account authentication ID token
	 */
	PlayStationNetworkIdToken = 'PLAYSTATION_NETWORK_ID_TOKEN',
	/**
	 * An access token for a user authenticated via the Bot Token Endpoint
	 *
	 * @see {@link https://docs.discord.com/developers/discord-social-sdk/development-guides/provisional-accounts/bot-token-endpoint}
	 */
	DiscordBotIssuedAccessToken = 'DISCORD_BOT_ISSUED_ACCESS_TOKEN',
}

/**
 * @see {@link https://docs.discord.com/developers/discord-social-sdk/development-guides/provisional-accounts/external-credentials-exchange#server-authentication-with-external-credentials-exchange}
 */
export interface RESTPostAPIPartnerSDKTokenJSONBody {
	/**
	 * Your application's client id
	 */
	client_id: Snowflake;
	/**
	 * Your application's client secret
	 */
	client_secret: string;
	/**
	 * The type of external identity provider that issued the `external_auth_token`
	 */
	external_auth_type: ExternalAuthType;
	/**
	 * The token issued by the external identity provider
	 */
	external_auth_token: string;
}

/**
 * @remarks If no account exists for the external identity yet, a provisional account is created for it.
 * @see {@link https://docs.discord.com/developers/discord-social-sdk/development-guides/provisional-accounts/external-credentials-exchange#external-credentials-exchange-response}
 */
export interface RESTPostAPIPartnerSDKTokenResult {
	access_token: string;
	id_token: string;
	token_type: string;
	expires_in: number;
	scope: string;
	/**
	 * @remarks
	 * This field may be present when exchanging an OIDC token. Using it with the refresh token grant is deprecated;
	 * request a new access token with a fresh external auth token instead.
	 * @see {@link https://docs.discord.com/developers/discord-social-sdk/development-guides/provisional-accounts/managing-accounts#refreshing-access-tokens}
	 */
	refresh_token?: string;
}

/**
 * @remarks This endpoint requires a bot token for authorization.
 * @see {@link https://docs.discord.com/developers/discord-social-sdk/development-guides/provisional-accounts/bot-token-endpoint#server-create-the-provisional-token}
 */
export interface RESTPostAPIPartnerSDKBotTokenJSONBody {
	/**
	 * The user's unique id in your game's account system
	 */
	external_user_id: string;
	/**
	 * The user's display name in your game's account system, used as the display name of the provisional account
	 */
	preferred_global_name?: string | undefined;
}

/**
 * @remarks If no account exists for the `external_user_id` yet, a provisional account is created for it.
 * @see {@link https://docs.discord.com/developers/discord-social-sdk/development-guides/provisional-accounts/bot-token-endpoint#bot-token-endpoint-response}
 */
export type RESTPostAPIPartnerSDKBotTokenResult = Omit<RESTPostAPIPartnerSDKTokenResult, 'refresh_token'>;

/**
 * Send the same `external_auth_type` and `external_auth_token` that were used to create the provisional account.
 *
 * @see {@link https://docs.discord.com/developers/discord-social-sdk/development-guides/provisional-accounts/unmerging-accounts#unmerging-with-external-credentials}
 */
export type RESTPostAPIPartnerSDKProvisionalAccountUnmergeJSONBody = RESTPostAPIPartnerSDKTokenJSONBody;

/**
 * @see {@link https://docs.discord.com/developers/discord-social-sdk/development-guides/provisional-accounts/unmerging-accounts#unmerging-with-external-credentials}
 */
export type RESTPostAPIPartnerSDKProvisionalAccountUnmergeResult = undefined;

/**
 * @remarks This endpoint requires a bot token for authorization.
 * @see {@link https://docs.discord.com/developers/discord-social-sdk/development-guides/provisional-accounts/unmerging-accounts#unmerging-with-bot-token-endpoint}
 */
export interface RESTPostAPIPartnerSDKBotProvisionalAccountUnmergeJSONBody {
	/**
	 * The `external_user_id` the provisional account was created with
	 */
	external_user_id: string;
}

/**
 * @see {@link https://docs.discord.com/developers/discord-social-sdk/development-guides/provisional-accounts/unmerging-accounts#unmerging-with-bot-token-endpoint}
 */
export type RESTPostAPIPartnerSDKBotProvisionalAccountUnmergeResult = undefined;

/**
 * @see {@link https://docs.discord.com/developers/discord-social-sdk/development-guides/publisher-level-account-linking#exchange-for-child-token}
 */
export interface RESTPostAPIPartnerSDKChildTokenJSONBody {
	/**
	 * The user's access token for the publisher (parent) application
	 */
	parent_access_token: string;
	/**
	 * The id of the game (child) application to issue the access token for
	 */
	child_application_id: Snowflake;
	/**
	 * The client secret of the publisher (parent) application
	 */
	parent_client_secret: string;
}

/**
 * @remarks No refresh token is returned. To get a new child access token, exchange the parent access token again.
 * @see {@link https://docs.discord.com/developers/discord-social-sdk/development-guides/publisher-level-account-linking#response-fields}
 */
export interface RESTPostAPIPartnerSDKChildTokenResult {
	/**
	 * The child access token to use with the Social SDK
	 */
	access_token: string;
	/**
	 * Always `Bearer`
	 */
	token_type: string;
	/**
	 * Token expiry time in seconds (matches parent token expiry)
	 */
	expires_in: number;
	/**
	 * OAuth2 scopes for the token
	 */
	scope: string;
}

/**
 * Free-form key–value pairs describing the moderation decision. Up to 5 keys; key length ≤ 1024 characters; value length ≤ 2000 characters.
 *
 * @see {@link https://docs.discord.com/developers/discord-social-sdk/how-to/integrate-moderation#dm-messages}
 */
export type RESTPutAPIPartnerSDKDMMessageModerationMetadataJSONBody = Record<string, string>;

/**
 * @see {@link https://docs.discord.com/developers/discord-social-sdk/how-to/integrate-moderation#dm-messages}
 */
export type RESTPutAPIPartnerSDKDMMessageModerationMetadataResult = undefined;
