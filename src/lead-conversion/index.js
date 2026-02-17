import { registerBlockType } from '@wordpress/blocks';
import './style.scss';
// styles for Editor WP
import './editor.scss';
/**
 * Internal dependencies
 */
import Edit from './edit';
import metadata from './block.json';

registerBlockType( metadata.name, {
	/**
	 * @see ./edit.js
	 */
	edit: Edit,
} );
