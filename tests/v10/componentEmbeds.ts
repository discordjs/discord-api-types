import type {
	APIActionRowComponent,
	APIButtonComponentWithCustomId,
	APICollapsibleComponent,
	APIComponentEmbed,
	APIComponentEmbedButton,
	APIComponentEmbedCollapsibleItem,
	APIComponentInEmbed,
	APIComponentInEmbedContainer,
	APIComponentInMessageActionRow,
	APIEmbed,
	APIFileComponent,
	APILabelComponent,
	APIMenuActionItemComponentWithCustomId,
	APIOverflowMenuComponent,
	APIStringSelectComponent,
	APITextDisplayComponent,
} from '../../v10';
import { ButtonStyle, ComponentType, EmbedType, MenuActionItemStyle } from '../../v10';
import { expectAssignable } from '../__utils__/type-assertions';

const payload: APIComponentEmbed = {
	component: {
		type: ComponentType.Container,
		components: [
			{
				type: ComponentType.ActionRow,
				components: [
					{ type: ComponentType.Button, style: ButtonStyle.Link, url: 'https://example.com', label: 'Open' },
				],
			},
			{
				type: ComponentType.Section,
				components: [{ type: ComponentType.TextDisplay, content: 'Preview' }],
				accessory: {
					type: ComponentType.Button,
					style: ButtonStyle.Link,
					url: 'https://example.com',
					emoji: { name: '🔗' },
				},
			},
			{ type: ComponentType.MediaGallery, items: [{ media: { url: 'https://example.com/image.png' } }] },
			{ type: ComponentType.Separator },
			{ type: ComponentType.TextDisplay, content: 'More information' },
			{
				type: ComponentType.Collapsible,
				items: [
					{
						label: 'Details',
						components: [
							{ type: ComponentType.TextDisplay, content: 'Hidden until expanded' },
							{
								type: ComponentType.ActionRow,
								components: [
									{
										type: ComponentType.OverflowMenu,
										groups: [
											{
												components: [
													{
														type: ComponentType.MenuActionItem,
														style: MenuActionItemStyle.Link,
														url: 'https://example.com/docs',
														label: 'Docs',
														description: 'Open the documentation',
													},
												],
											},
										],
									},
								],
							},
						],
					},
				],
			},
			{
				type: ComponentType.Section,
				components: [{ type: ComponentType.TextDisplay, content: 'More actions' }],
				accessory: {
					type: ComponentType.OverflowMenu,
					groups: [
						{
							label: 'Links',
							components: [
								{
									type: ComponentType.MenuActionItem,
									style: MenuActionItemStyle.Link,
									url: 'https://example.com',
									label: 'Website',
								},
							],
						},
					],
				},
			},
		],
	},
};

expectAssignable<APIEmbed>({ type: EmbedType.Components, components: [payload.component] });

expectAssignable<APIComponentEmbedButton>({
	type: ComponentType.Button,
	style: ButtonStyle.Link,
	url: 'https://example.com',
	label: 'Open',
	emoji: { name: '🔗' },
});

// Discriminating an embed action row narrows its buttons to link buttons and its menu action items to link items.
for (const component of payload.component.components) {
	if (component.type === ComponentType.ActionRow) {
		for (const child of component.components) {
			if (child.type === ComponentType.Button) {
				expectAssignable<ButtonStyle.Link>(child.style);
			} else {
				expectAssignable<MenuActionItemStyle.Link>(child.groups[0].components[0].style);
			}
		}
	}
}

declare const customButton: APIButtonComponentWithCustomId;
declare const customMenuItem: APIMenuActionItemComponentWithCustomId;
declare const interactiveOverflowMenu: APIOverflowMenuComponent;
declare const messageCollapsible: APICollapsibleComponent;
declare const messageActionRow: APIActionRowComponent<APIComponentInMessageActionRow>;
declare const selectRow: APIActionRowComponent<APIStringSelectComponent>;
declare const file: APIFileComponent;
declare const label: APILabelComponent;
declare const textDisplay: APITextDisplayComponent;

// @ts-expect-error - Component embeds cannot contain interactive buttons.
expectAssignable<APIComponentEmbedButton>(customButton);
// @ts-expect-error - A component embed button requires a label or an emoji.
expectAssignable<APIComponentEmbedButton>({
	type: ComponentType.Button,
	style: ButtonStyle.Link,
	url: 'https://example.com',
});
// @ts-expect-error - Select menus cannot be nested in component embed action rows.
expectAssignable<APIComponentInEmbedContainer>(selectRow);
// @ts-expect-error - Containers cannot be nested in component embeds.
expectAssignable<APIComponentInEmbedContainer>(payload.component);
// @ts-expect-error - File components are not supported in component embeds.
expectAssignable<APIComponentInEmbed>(file);
// @ts-expect-error - Modal components are not supported in component embeds.
expectAssignable<APIComponentInEmbed>(label);
// @ts-expect-error - Only containers can be top-level components in an embed.
expectAssignable<APIEmbed>({ type: EmbedType.Components, components: [textDisplay] });
// @ts-expect-error - The website payload requires a container at its root.
expectAssignable<APIComponentEmbed>({ component: { type: ComponentType.TextDisplay, content: 'Preview' } });
// @ts-expect-error - Component embeds cannot contain interactive menu action items.
expectAssignable<APIComponentInEmbed>(customMenuItem);
// @ts-expect-error - Overflow menus in component embeds can only contain link menu action items.
expectAssignable<APIComponentInEmbed>(interactiveOverflowMenu);
// @ts-expect-error - Collapsible items in component embeds cannot contain file components.
expectAssignable<APIComponentEmbedCollapsibleItem>({ label: 'Files', components: [file] });
// @ts-expect-error - Collapsibles cannot be nested.
expectAssignable<APIComponentEmbedCollapsibleItem>({ label: 'Nested', components: [messageCollapsible] });
// @ts-expect-error - A message collapsible may contain components that component embeds do not support.
expectAssignable<APIComponentInEmbedContainer>(messageCollapsible);
// @ts-expect-error - A message action row may contain interactive components.
expectAssignable<APIComponentInEmbedContainer>(messageActionRow);
