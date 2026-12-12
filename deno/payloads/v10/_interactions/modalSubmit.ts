import type { Snowflake } from '../../../globals.ts';
import type {
	APIBaseInteraction,
	APIDMInteractionWrapper,
	APIGuildInteractionWrapper,
	APIInteractionDataResolved,
	ComponentType,
	InteractionType,
} from '../mod.ts';
import type { APIBaseComponent } from '../message.ts';

export interface APIBaseModalSubmissionComponent<T extends ComponentType> extends APIBaseComponent<T> {
	id: number;
}

export interface APIBaseModalSubmitComponent<T extends ComponentType> extends APIBaseModalSubmissionComponent<T> {
	custom_id: string;
}

export interface APIModalSubmitTextInputComponent extends APIBaseModalSubmitComponent<ComponentType.TextInput> {
	value: string;
}

export interface APIModalSubmitStringSelectComponent extends APIBaseModalSubmitComponent<ComponentType.StringSelect> {
	values: string[];
}

export interface APIModalSubmitUserSelectComponent extends APIBaseModalSubmitComponent<ComponentType.UserSelect> {
	values: Snowflake[];
}

export interface APIModalSubmitRoleSelectComponent extends APIBaseModalSubmitComponent<ComponentType.RoleSelect> {
	values: Snowflake[];
}

export interface APIModalSubmitMentionableSelectComponent extends APIBaseModalSubmitComponent<ComponentType.MentionableSelect> {
	values: Snowflake[];
}

export interface APIModalSubmitChannelSelectComponent extends APIBaseModalSubmitComponent<ComponentType.ChannelSelect> {
	values: Snowflake[];
}

export interface APIModalSubmitFileUploadComponent extends APIBaseModalSubmitComponent<ComponentType.FileUpload> {
	values: Snowflake[];
}

export interface APIModalSubmitRadioGroupComponent extends APIBaseModalSubmitComponent<ComponentType.RadioGroup> {
	value: string | null;
}

export interface APIModalSubmitCheckboxGroupComponent extends APIBaseModalSubmitComponent<ComponentType.CheckboxGroup> {
	values: string[];
}

export interface APIModalSubmitCheckboxComponent extends APIBaseModalSubmitComponent<ComponentType.Checkbox> {
	value: boolean;
}

/**
 * @unstable This component is not publicly released and is currently in preview.
 */
export interface APIModalSubmitColorPickerComponent extends APIBaseModalSubmitComponent<ComponentType.ColorPicker> {
	value: number | null;
}

export type ModalSubmitComponent =
	| APIModalSubmitChannelSelectComponent
	| APIModalSubmitCheckboxComponent
	| APIModalSubmitCheckboxGroupComponent
	| APIModalSubmitColorPickerComponent
	| APIModalSubmitFileUploadComponent
	| APIModalSubmitMentionableSelectComponent
	| APIModalSubmitRadioGroupComponent
	| APIModalSubmitRoleSelectComponent
	| APIModalSubmitStringSelectComponent
	| APIModalSubmitTextInputComponent
	| APIModalSubmitUserSelectComponent;

export interface ModalSubmitActionRowComponent extends APIBaseModalSubmissionComponent<ComponentType.ActionRow> {
	components: APIModalSubmitTextInputComponent[];
}

export interface ModalSubmitTextDisplayComponent extends APIBaseModalSubmissionComponent<ComponentType.TextDisplay> {}

export interface ModalSubmitLabelComponent extends APIBaseModalSubmissionComponent<ComponentType.Label> {
	component: ModalSubmitComponent;
}

export type APIModalSubmissionComponent =
	ModalSubmitActionRowComponent | ModalSubmitLabelComponent | ModalSubmitTextDisplayComponent;

/**
 * @see {@link https://discord.com/developers/docs/interactions/receiving-and-responding#interaction-object-modal-submit-data-structure}
 */
export interface APIModalSubmission {
	/**
	 * Data for users, members, channels, and roles in the modal's auto-populated select menus
	 *
	 * @see {@link https://discord.com/developers/docs/interactions/receiving-and-responding#interaction-object-resolved-data-structure}
	 */
	resolved?: APIInteractionDataResolved;
	/**
	 * A developer-defined identifier for the component, max 100 characters
	 */
	custom_id: string;
	/**
	 * A list of child components
	 */
	components: APIModalSubmissionComponent[];
}

/**
 * @see {@link https://discord.com/developers/docs/interactions/receiving-and-responding#interaction-object}
 */
export type APIModalSubmitInteraction = APIBaseInteraction<InteractionType.ModalSubmit, APIModalSubmission> &
	Required<Pick<APIBaseInteraction<InteractionType.ModalSubmit, APIModalSubmission>, 'data'>>;

/**
 * @see {@link https://discord.com/developers/docs/interactions/receiving-and-responding#interaction-object}
 */
export type APIModalSubmitDMInteraction = APIDMInteractionWrapper<APIModalSubmitInteraction>;

/**
 * @see {@link https://discord.com/developers/docs/interactions/receiving-and-responding#interaction-object}
 */
export type APIModalSubmitGuildInteraction = APIGuildInteractionWrapper<APIModalSubmitInteraction>;
