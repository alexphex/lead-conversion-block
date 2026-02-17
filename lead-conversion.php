<?php
/**
 * Plugin Name:       Lead Conversion
 * Description:       Lead generation block with conditional display logic.
 * Version:           0.1.0
 * Author:            The WordPress Contributors
 * Text Domain:       lead-conversion
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

// Block registration (WP 6.8 approach)
function create_block_lead_conversion_block_init() {
    if ( function_exists( 'wp_register_block_types_from_metadata_collection' ) ) {
        wp_register_block_types_from_metadata_collection( __DIR__ . '/build', __DIR__ . '/build/blocks-manifest.php' );
    } else {
        // Fallback for WP versions < 6.8
        register_block_type( __DIR__ . '/build' );
    }
}
add_action( 'init', 'create_block_lead_conversion_block_init' );

// ---------------- CPT LEADS ----------------

function lc_register_leads_post_type() {
    register_post_type( 'lc_lead', [
        'labels' => [
            'name'               => 'Leads',
            'singular_name'      => 'Lead',
            'all_items'          => 'All leads',
            'menu_name'          => 'Leads (Block)',
        ],
        'public'              => false,
        'show_ui'             => true,
        'has_archive'         => false,
        'menu_icon'           => 'dashicons-email-alt',
        'supports'            => [ 'title' ], 
        'capability_type'     => 'post',
        'capabilities'        => [ 'create_posts' => 'do_not_allow' ],
        'map_meta_cap'        => true,
    ]);
}
add_action( 'init', 'lc_register_leads_post_type' );

// Columns in the Leads table
add_filter( 'manage_lc_lead_posts_columns', function( $columns ) {
    return [
        'cb'      => $columns['cb'],
        'title'   => 'Email',
        'form_id' => 'Form ID',
        'source'  => 'Page',
        'date'    => 'Date',
    ];
});

add_action( 'manage_lc_lead_posts_custom_column', function( $column, $post_id ) {
    switch ( $column ) {
        case 'form_id':
            echo esc_html( get_post_meta( $post_id, '_lc_form_id', true ) ?: '—' );
            break;
        case 'source':
            $url = get_post_meta( $post_id, '_lc_lead_source', true );
            if ( $url ) {
                printf( '<a href="%s" target="_blank" rel="noopener">%s</a>', esc_url( $url ), 'Open link' );
            } else {
                echo '—';
            }
            break;
    }
}, 10, 2 );

// ---------------- REST API ----------------

function lc_register_rest_routes() {
    register_rest_route( 'lead-conversion/v1', '/submit', [
        'methods'             => 'POST',
        'callback'            => 'lc_handle_lead_submission',
        'permission_callback' => '__return_true', 
        'args'                => [
            'email' => [
                'required'          => true,
                'sanitize_callback' => 'sanitize_email',
                'validate_callback' => function($param) { return is_email($param); }
            ],
            'form_id' => [
                'sanitize_callback' => 'sanitize_title',
            ],
            'source' => [
                'sanitize_callback' => 'esc_url_raw',
            ],
        ],
    ] );
}
add_action( 'rest_api_init', 'lc_register_rest_routes' );

function lc_handle_lead_submission( $request ) {
    // The parameters are already cleared thanks to the section 'args' in register_rest_route
    $email   = $request->get_param( 'email' );
    $form_id = $request->get_param( 'form_id' ) ?: 'default';
    $source  = $request->get_param( 'source' );

    $post_id = wp_insert_post([
        'post_type'   => 'lc_lead',
        'post_title'  => $email,
        'post_status' => 'publish',
        'meta_input'  => [
            '_lc_lead_email'   => $email,
            '_lc_form_id'      => $form_id,
            '_lc_lead_source'  => $source,
        ],
    ]);

    if ( is_wp_error( $post_id ) ) {
        return new WP_Error( 'db_error', 'Error saving to database', [ 'status' => 500 ] );
    }

    return new WP_REST_Response( [
        'status'  => 'success',
        'message' => 'Thank you! The data has been saved successfully.',
    ], 200 );
}