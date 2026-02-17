<?php
/**
 * PHP file to use when rendering the block type on the server.
 */

// 1. Preparing and cleaning base data (Sanitize on receipt)
$cta_type = $attributes['ctaType'] ?? 'inline';
// clear the form ID, since it goes into HTML attributes and JS
$form_id  = sanitize_title( $attributes['formId'] ?? 'default' ); 
$api_url  = $attributes['apiEndpoint'] ?? '';
$delay    = intval( $attributes['delay'] ?? 0 ); // reduce it to a number

// ----- check on display (Server-side) ------

$user_display = $attributes['displayUser'] ?? 'all';
if ( 'guests' === $user_display && is_user_logged_in() ) return '';
if ( 'members' === $user_display && ! is_user_logged_in() ) return '';

$excluded_str = $attributes['excludePageIds'] ?? '';
if ( ! empty( $excluded_str ) ) {
    $excluded = array_map( 'trim', explode( ',', $excluded_str ) );
    if ( in_array( (string) get_the_ID(), $excluded, true ) ) return '';
}

// ------ block wrapper attributes ------

$wrapper_attributes = get_block_wrapper_attributes([
    'class'               => "lc-block lc-type-" . esc_attr( $cta_type ),
    'data-cta-type'       => esc_attr( $cta_type ),
    'data-delay'          => esc_attr( $delay ),
    'data-form-id'        => esc_attr( $form_id ),
    'data-api'            => esc_url( $api_url ),
    'data-require-utm'    => ! empty( $attributes['requireUtm'] ) ? '1' : '0',
    'data-check-referrer' => ! empty( $attributes['checkReferrer'] ) ? '1' : '0',
    'data-frequency-days' => intval( $attributes['frequencyDays'] ?? 0 ),
]);
?>

<div <?php echo $wrapper_attributes; ?>>
    <div class="lc-block-inner">
        
        <?php if ( ! empty( $attributes['title'] ) ) : ?>
            <h3 class="lc-title"><?php echo esc_html( $attributes['title'] ); ?></h3>
        <?php endif; ?>

        <?php if ( ! empty( $attributes['description'] ) ) : ?>
            <div class="lc-description">
                <?php 
                    // Using wp_kses_post to safely output HTML (links, b, i)
                    echo wp_kses_post( $attributes['description'] ); 
                ?>
            </div>
        <?php endif; ?>

        <div class="lc-action-area">
            <?php if ( 'inline' === $cta_type ) : ?>
                <form class="lc-form" id="lc-form-<?php echo esc_attr( $form_id ); ?>">
                    <input 
                        type="email" 
                        placeholder="<?php echo esc_attr( $attributes['placeholder'] ?? 'Email' ); ?>" 
                        required 
                    />
                    <button type="submit" class="lc-submit-btn">
                        <?php echo esc_html( $attributes['buttonText'] ?? 'Send' ); ?>
                    </button>
                </form>
            <?php else : ?>
                <button 
                    class="lc-trigger-btn" 
                    data-action="<?php echo esc_attr( $cta_type ); ?>"
                >
                    <?php echo esc_html( $attributes['buttonText'] ?? 'Click me' ); ?>
                </button>
            <?php endif; ?>
        </div>

        <div class="lc-feedback" style="display: none;"></div>
    </div>
</div>