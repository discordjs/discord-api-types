import type {
	APIComponentInCollapsibleItem,
	APIComponentInContainer,
	APIMessageTopLevelComponent,
	APISectionV2Component,
} from '../../v10';
import { ButtonStyle, ComponentType } from '../../v10';
import { expectAssignable } from '../__utils__/type-assertions';

const text = { type: ComponentType.TextDisplay, content: 'Pikachu' } as const;
const thumbnail = { type: ComponentType.Thumbnail, media: { url: 'https://example.com/image.png' } } as const;
const button = { type: ComponentType.Button, style: ButtonStyle.Primary, custom_id: 'view', label: 'View' } as const;

expectAssignable<APISectionV2Component>({
	type: ComponentType.SectionV2,
	components: [text],
	leading_accessory: thumbnail,
});

expectAssignable<APISectionV2Component>({
	type: ComponentType.SectionV2,
	components: [text],
	trailing_accessory: button,
});

expectAssignable<APISectionV2Component>({
	type: ComponentType.SectionV2,
	components: [text],
	leading_accessory: thumbnail,
	trailing_accessory: thumbnail,
});

declare const section: APISectionV2Component;

expectAssignable<APIMessageTopLevelComponent>(section);
expectAssignable<APIComponentInContainer>(section);
expectAssignable<APIComponentInCollapsibleItem>(section);

// @ts-expect-error - A section v2 requires a leading or a trailing accessory.
expectAssignable<APISectionV2Component>({ type: ComponentType.SectionV2, components: [text] });
expectAssignable<APISectionV2Component>({
	type: ComponentType.SectionV2,
	components: [text],
	// @ts-expect-error - The leading accessory only accepts a thumbnail.
	leading_accessory: button,
});
