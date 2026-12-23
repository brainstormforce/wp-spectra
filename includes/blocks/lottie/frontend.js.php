<?php
/**
 * Frontend JS File.
 *
 * @since 2.0.0
 *
 * @package uagb
 */

$base_selector = 'uagb-block-';
$selector      = $base_selector . $id;

// Validate the external Lottie URL before handing it to the player. Restricting esc_url_raw() to
// the http/https protocols strips unsafe schemes such as data: and javascript:, which is how
// attacker-controlled Lottie JSON would otherwise be pointed at the animation player. Legitimate
// http(s) URLs (including media-library files) are left untouched. The bundled player no longer
// evaluates Lottie expressions (see assets/js/uagb-bodymovin.min.js), so even a fetched remote
// animation cannot run script; this is defence in depth on the source URL.
if ( isset( $attr['lottieURl'] ) && is_string( $attr['lottieURl'] ) && '' !== $attr['lottieURl'] ) {
	$attr['lottieURl'] = esc_url_raw( $attr['lottieURl'], array( 'http', 'https' ) );
}

// Restrict off-site Lottie URLs to trusted authors. lottieURl is a free-form attribute, so a
// Contributor (who lacks unfiltered_html, and cannot upload, so can only supply an external URL)
// could point the block at an animation on a server they control, which the player fetches on
// view/preview. Same-origin and media-library URLs are always allowed; an off-site URL is only
// honoured when the post author may use unfiltered_html (Editors/Administrators). Combined with the
// removal of the player's expression eval, this stops an untrusted author from sourcing animation
// data from an attacker-controlled origin.
if ( isset( $attr['lottieURl'] ) && is_string( $attr['lottieURl'] ) && '' !== $attr['lottieURl'] ) {
	$lottie_host = wp_parse_url( $attr['lottieURl'], PHP_URL_HOST );
	$site_host   = wp_parse_url( home_url(), PHP_URL_HOST );
	$lottie_host = is_string( $lottie_host ) ? $lottie_host : '';
	$site_host   = is_string( $site_host ) ? $site_host : '';

	if ( '' !== $lottie_host && 0 !== strcasecmp( $lottie_host, $site_host ) ) {
		// Resolve the post being rendered from the asset pipeline (reliable), falling back to the
		// loop context. author_can() then checks the post AUTHOR's capability, not the viewer's.
		$lottie_post_id = class_exists( 'UAGB_Post_Assets' ) && UAGB_Post_Assets::$current_render_post_id
			? UAGB_Post_Assets::$current_render_post_id
			: get_the_ID();

		if ( ! $lottie_post_id || ! author_can( $lottie_post_id, 'unfiltered_html' ) ) {
			$attr['lottieURl'] = '';
		}
	}
}

// jsonLottie is editor-only UI state (the selected media object) and is never used by the frontend
// player, so drop it from the serialized attributes rather than emitting unvalidated data onto the
// page. This also prevents it from ever becoming a second route to feed animation data to a player.
unset( $attr['jsonLottie'] ); // phpcs:ignore WordPressVIPMinimum.Variables.VariableAnalysis.UndefinedUnsetVariable -- $attr is provided by the block render scope that includes this file.

ob_start();
?>
window.addEventListener( 'DOMContentLoaded', function() {
	UAGBLottie._run( <?php echo wp_json_encode( $attr ); ?>, '<?php echo esc_attr( $selector ); ?>' );
});
<?php
return ob_get_clean();
?>
