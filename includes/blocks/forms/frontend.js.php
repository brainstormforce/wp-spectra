<?php
/**
 * Frontend JS File.
 *
 * @since 2.0.0
 *
 * @package uagb
 */

$selector        = '.uagb-block-' . $id;
$current_post_id = get_the_ID();
$curr_user       = wp_get_current_user();
$default_email   = $curr_user->user_email;

// Whether the form has a recipient resolvable at submit time. Mirrors the previous fallback behavior
// exactly: use the configured To when it is a non-empty string, otherwise fall back to the current user's
// email; the form has a recipient if sanitize_email() would have returned a non-empty result.
$resolved_recipient = (
	isset( $attr['afterSubmitToEmail'] )
	&& is_string( $attr['afterSubmitToEmail'] )
	&& '' !== trim( $attr['afterSubmitToEmail'] )
)
	? sanitize_email( $attr['afterSubmitToEmail'] )
	: sanitize_email( $default_email );

$has_form_recipient = '' !== $resolved_recipient;

// Define the attributes with expected types and default values.
/**
 * $js_attr Configuration Array
 *
 * - block_id (string): Unique block ID.
 * - reCaptchaEnable (bool): Whether reCAPTCHA is enabled. Default: false.
 * - reCaptchaType (string): Type of reCAPTCHA ('v2' or 'v3'). Default: 'v2'.
 * - reCaptchaSiteKeyV2 (string): Site key for reCAPTCHA v2. Default: ''.
 * - reCaptchaSiteKeyV3 (string): Site key for reCAPTCHA v3. Default: ''.
 * - hasFormRecipient (bool): Whether a To recipient is resolvable at submit time. Default: false.
 * - afterSubmitEmailSubject (string): Email subject after submission. Default: 'Form Submission'.
 * - sendAfterSubmitEmail (bool): Whether to send an email after submission. Default: true.
 * - confirmationType (string): Confirmation type ('message' or 'url'). Default: 'message'.
 * - hidereCaptchaBatch (bool): Whether to hide reCAPTCHA for batch submissions. Default: false.
 * - captchaMessage (string): Custom message for CAPTCHA validation. Default: 'Please fill up the above captcha.'.
 * - confirmationUrl (string): Redirect URL for confirmation. Default: ''.
 *
 * Note: reCAPTCHA secret keys are intentionally NOT included here as they must never be exposed in frontend JavaScript.
 * Secret keys are used server-side only for verification.
 *
 * Note: Recipient email addresses (To/CC/BCC) are intentionally NOT included here. They must not be exposed
 * in frontend HTML / inline JavaScript. They are read server-side from the saved block attributes at submit time.
 */
$js_attr = array(
	'block_id'                => $attr['block_id'],
	'reCaptchaEnable'         => isset( $attr['reCaptchaEnable'] ) ? filter_var( $attr['reCaptchaEnable'], FILTER_VALIDATE_BOOLEAN ) : false,
	'reCaptchaType'           => isset( $attr['reCaptchaType'] ) && is_string( $attr['reCaptchaType'] ) ? sanitize_text_field( $attr['reCaptchaType'] ) : 'v2',
	'reCaptchaSiteKeyV2'      => isset( $attr['reCaptchaSiteKeyV2'] ) && is_string( $attr['reCaptchaSiteKeyV2'] ) ? sanitize_text_field( $attr['reCaptchaSiteKeyV2'] ) : '',
	// SECURITY: reCaptchaSecretKeyV2 removed - secret keys must never be exposed in frontend JavaScript.
	'reCaptchaSiteKeyV3'      => isset( $attr['reCaptchaSiteKeyV3'] ) && is_string( $attr['reCaptchaSiteKeyV3'] ) ? sanitize_text_field( $attr['reCaptchaSiteKeyV3'] ) : '',
	// SECURITY: reCaptchaSecretKeyV3 removed - secret keys must never be exposed in frontend JavaScript.
	// SECURITY: afterSubmitToEmail / afterSubmitCcEmail / afterSubmitBccEmail removed - recipient addresses
	// must not be exposed in frontend HTML. They are resolved server-side from saved block attributes.
	'hasFormRecipient'        => $has_form_recipient,
	'afterSubmitEmailSubject' => isset( $attr['afterSubmitEmailSubject'] ) && is_string( $attr['afterSubmitEmailSubject'] ) ? sanitize_text_field( $attr['afterSubmitEmailSubject'] ) : __( 'Form Submission', 'ultimate-addons-for-gutenberg' ),
	'sendAfterSubmitEmail'    => isset( $attr['sendAfterSubmitEmail'] ) ? filter_var( $attr['sendAfterSubmitEmail'], FILTER_VALIDATE_BOOLEAN ) : true,
	'confirmationType'        => isset( $attr['confirmationType'] ) && is_string( $attr['confirmationType'] ) ? sanitize_text_field( $attr['confirmationType'] ) : 'message',
	'hidereCaptchaBatch'      => isset( $attr['hidereCaptchaBatch'] ) ? filter_var( $attr['hidereCaptchaBatch'], FILTER_VALIDATE_BOOLEAN ) : false,
	'captchaMessage'          => isset( $attr['captchaMessage'] ) && is_string( $attr['captchaMessage'] ) ? sanitize_textarea_field( $attr['captchaMessage'] ) : __( 'Please fill up the above captcha.', 'ultimate-addons-for-gutenberg' ),
	'confirmationUrl'         => isset( $attr['confirmationUrl'] ) && is_string( $attr['confirmationUrl'] ) ? UAGB_Forms::validate_confirmation_url( $attr['confirmationUrl'] ) : '',
);
ob_start();
?>
window.addEventListener("DOMContentLoaded", function(){
	UAGBForms.init( <?php echo wp_json_encode( $js_attr ); ?>, '<?php echo esc_attr( $selector ); ?>', <?php echo wp_json_encode( $current_post_id ); ?> );
});
<?php
return ob_get_clean();
?>
