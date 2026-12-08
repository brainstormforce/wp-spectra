/**
 * Helpers for WordPress 7.2's InnerBlocks `template` migration.
 *
 * WP 7.2 deprecated passing `template` / `templateInsertUpdatesSelection` to
 * `InnerBlocks` / `useInnerBlocksProps`:
 *
 *   "The template prop of InnerBlocks and useInnerBlocksProps is deprecated
 *    since version 7.2. Please use a `template` declared in the block type
 *    settings instead."
 *
 * On WP 7.2+ core resolves the template from the block type settings
 * (`getBlockType( name )?.template`) whenever the prop is omitted. That
 * settings resolution does NOT exist before 7.2 — there the template only
 * applies when it is passed as a prop. So, to keep identical behaviour on every
 * supported core:
 *
 *   - WP < 7.2  → keep passing the `template` prop (unchanged behaviour).
 *   - WP >= 7.2 → omit the prop (no deprecation) and declare the same template
 *                 in the block type settings via `withBlockTypeTemplate()`.
 */

/**
 * Parse the running WordPress version from the localized blocks info.
 *
 * @return {{major:number, minor:number}|null} Parsed version, or null if unknown.
 */
const parseWpVersion = () => {
	const version =
		typeof uagb_blocks_info !== 'undefined' ? uagb_blocks_info?.wp_version : null; // eslint-disable-line no-undef

	if ( typeof version !== 'string' ) {
		return null;
	}

	const parts = version.split( '.' );
	const major = parseInt( parts[ 0 ], 10 );

	if ( ! Number.isFinite( major ) ) {
		return null;
	}

	const minor = parseInt( parts[ 1 ], 10 );

	return { major, minor: Number.isFinite( minor ) ? minor : 0 };
};

/**
 * Whether core reads the InnerBlocks template from the block type settings
 * (WP 7.2+). When the version is unknown we return false so the template keeps
 * being passed as a prop — functional on every core, at worst a console notice
 * on an exotic 7.2 setup that does not expose `wp_version`.
 *
 * @return {boolean} True on WP 7.2 or newer.
 */
export const coreSupportsBlockTypeTemplate = () => {
	const v = parseWpVersion();

	if ( ! v ) {
		return false;
	}

	if ( v.major !== 7 ) {
		return v.major > 7;
	}

	return v.minor >= 2;
};

/**
 * Props to spread onto `InnerBlocks` / `useInnerBlocksProps`.
 *
 * On WP < 7.2 this returns the `template` (and optional
 * `templateInsertUpdatesSelection`) so the block keeps inserting its defaults.
 * On WP 7.2+ it returns an empty object so nothing deprecated is passed; the
 * matching `withBlockTypeTemplate()` declaration supplies the template instead.
 *
 * @param {Array}   template                                 Inner block template.
 * @param {Object}  [options]                                Options.
 * @param {boolean} [options.templateInsertUpdatesSelection] Pass-through flag.
 * @return {Object} Props to spread (may be empty).
 */
export const innerBlockTemplateProps = ( template, { templateInsertUpdatesSelection } = {} ) => {
	if ( coreSupportsBlockTypeTemplate() ) {
		return {};
	}

	const props = { template };

	if ( templateInsertUpdatesSelection !== undefined ) {
		props.templateInsertUpdatesSelection = templateInsertUpdatesSelection;
	}

	return props;
};

/**
 * Props to spread onto `InnerBlocks` for blocks whose template is PER-INSTANCE.
 *
 * The WP 7.2 block-type template migration does not apply to blocks like Post Grid /
 * Post Carousel / Post Masonry, whose InnerBlocks template is the block's own saved
 * `layoutConfig` (a different custom order on every instance). A static block-type
 * template declared via `withBlockTypeTemplate()` cannot represent that, so on WP 7.2
 * re-opening Edit Layout would rebuild from the static default and lose the saved order.
 * These blocks must therefore keep passing the dynamic `template` prop on every WP
 * version - the 7.2 deprecation is only a console notice and the prop still works.
 *
 * @param {Array} template Per-instance inner block template (e.g. the saved layoutConfig).
 * @return {Object} Props to spread onto InnerBlocks on every WP version.
 */
export const dynamicInnerBlockTemplateProps = ( template ) => ( { template } );

/**
 * Merge an InnerBlocks template into the settings passed to `registerBlockType`.
 *
 * On WP 7.2+ core reads these keys; on older cores they are simply ignored, so
 * this is always safe to call.
 *
 * @param {Object}  settings                                 registerBlockType settings.
 * @param {Array}   template                                 Inner block template.
 * @param {Object}  [options]                                Options.
 * @param {boolean} [options.templateInsertUpdatesSelection] Pass-through flag.
 * @return {Object} Settings with the template declared.
 */
export const withBlockTypeTemplate = ( settings, template, { templateInsertUpdatesSelection } = {} ) => {
	const next = { ...settings, template };

	if ( templateInsertUpdatesSelection !== undefined ) {
		next.templateInsertUpdatesSelection = templateInsertUpdatesSelection;
	}

	return next;
};
