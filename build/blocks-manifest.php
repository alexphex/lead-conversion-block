<?php
// This file is generated. Do not modify it manually.
return array(
	'lead-conversion' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'create-block/lead-conversion',
		'version' => '0.1.0',
		'title' => 'Lead Conversion',
		'category' => 'widgets',
		'icon' => 'groups',
		'description' => 'Custom dynamic Gutenberg block with conditional rendering, API integration and marketing logic.',
		'example' => array(
			
		),
		'supports' => array(
			'html' => false
		),
		'attributes' => array(
			'title' => array(
				'type' => 'string',
				'default' => ''
			),
			'description' => array(
				'type' => 'string',
				'default' => ''
			),
			'buttonText' => array(
				'type' => 'string',
				'default' => 'Send'
			),
			'placeholder' => array(
				'type' => 'string',
				'default' => 'Your email...'
			),
			'ctaType' => array(
				'type' => 'string',
				'default' => 'inline'
			),
			'delay' => array(
				'type' => 'number',
				'default' => 0
			),
			'frequency' => array(
				'type' => 'string',
				'default' => 'always'
			),
			'formId' => array(
				'type' => 'string',
				'default' => 'default-form'
			),
			'apiEndpoint' => array(
				'type' => 'string',
				'default' => '/wp-json/lead-conversion/v1/submit'
			),
			'displayUser' => array(
				'type' => 'string',
				'default' => 'all'
			),
			'excludePageIds' => array(
				'type' => 'string',
				'default' => ''
			),
			'requireUtm' => array(
				'type' => 'boolean',
				'default' => false
			),
			'checkReferrer' => array(
				'type' => 'boolean',
				'default' => false
			),
			'frequencyDays' => array(
				'type' => 'number',
				'default' => 0
			)
		),
		'textdomain' => 'lead-conversion',
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'style' => 'file:./style-index.css',
		'render' => 'file:./render.php',
		'viewScript' => 'file:./view.js'
	)
);
