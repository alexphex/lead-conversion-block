import { __ } from '@wordpress/i18n';
import { 
    useBlockProps, 
    InspectorControls 
} from '@wordpress/block-editor';
import { 
    PanelBody,
    TextControl, 
    SelectControl, 
    TextareaControl,
    RangeControl,
    ToggleControl 
} from '@wordpress/components';

export default function Edit( { attributes, setAttributes } ) {
    const { 
        title, description, buttonText, placeholder,
        ctaType, delay,
        formId, apiEndpoint,
        displayUser, excludePageIds, requireUtm,
        checkReferrer, frequencyDays 
    } = attributes;

    return (
        <div { ...useBlockProps() }>
            <InspectorControls>
                { /* Group: Display Conditions */ }
                <PanelBody title={ __( 'Display Conditions', 'lead-conversion' ) } initialOpen={ true }>
                    <SelectControl
                        label="Who should I show it to?"
                        value={ displayUser }
                        options={[
                            { label: 'All', value: 'all' },
                            { label: 'Only guests', value: 'guests' },
                            { label: 'Only members', value: 'members' },
                        ]}
                        onChange={ ( val ) => setAttributes( { displayUser: val } ) }
                    />
                    <TextControl
                        label="Hide by page ID (comma separated)"
                        value={ excludePageIds }
                        help="Ex: 12, 45, 102"
                        onChange={ ( val ) => setAttributes( { excludePageIds: val } ) }
                    />
                    <ToggleControl
                        label="For UTM traffic only"
                        help="Show only if URL contains utm_source"
                        checked={ requireUtm }
                        onChange={ ( val ) => setAttributes( { requireUtm: val } ) }
                    />
                    <ToggleControl
                        label="For external transitions only"
                        help="Hide if the user came from an internal page of the site"
                        checked={ checkReferrer }
                        onChange={ ( val ) => setAttributes( { checkReferrer: val } ) }
                    />
                    <RangeControl
                        label="Display limit (days)"
                        value={ frequencyDays }
                        onChange={ ( val ) => setAttributes( { frequencyDays: val } ) }
                        min={ 0 }
                        max={ 30 }
                        help="How many days should the form wait to be shown again after a successful submission? 0 — always."
                    />
                </PanelBody>

                { /* Group: Content */ }
                <PanelBody title={ __( 'Content', 'lead-conversion' ) } initialOpen={ false }>
                    <TextControl
                        label={ __( 'Title', 'lead-conversion' ) }
                        value={ title }
                        onChange={ ( val ) => setAttributes( { title: val } ) }
                    />
                    <TextareaControl
                        label={ __( 'Description', 'lead-conversion' ) }
                        value={ description }
                        onChange={ ( val ) => setAttributes( { description: val } ) }
                    />
                    <TextControl
                        label={ __( 'Button text', 'lead-conversion' ) }
                        value={ buttonText }
                        onChange={ ( val ) => setAttributes( { buttonText: val } ) }
                    />
                    <TextControl
                        label={ __( 'Form placeholder', 'lead-conversion' ) }
                        value={ placeholder }
                        onChange={ ( val ) => setAttributes( { placeholder: val } ) }
                    />
                </PanelBody>

                { /* Group: Behavior */ }
                <PanelBody title={ __( 'Type and Delay', 'lead-conversion' ) } initialOpen={ false }>
                    <SelectControl
                        label={ __( 'Type CTA', 'lead-conversion' ) }
                        value={ ctaType }
                        options={ [
                            { label: 'Inline form', value: 'inline' },
                            { label: 'Button → Modal', value: 'modal' },
                        ] }
                        onChange={ ( val ) => setAttributes( { ctaType: val } ) }
                    />
                    <RangeControl
                        label={ __( 'Appearance delay (sec)', 'lead-conversion' ) }
                        value={ delay }
                        onChange={ ( val ) => setAttributes( { delay: val } ) }
                        min={ 0 }
                        max={ 60 }
                    />
                </PanelBody>

                { /* Group: Data & API */ }
                <PanelBody title={ __( 'Data & API', 'lead-conversion' ) } initialOpen={ false }>
                    <TextControl
                        label={ __( 'Form ID', 'lead-conversion' ) }
                        value={ formId }
                        onChange={ ( val ) => setAttributes( { formId: val } ) }
                    />
                    <TextControl
                        label={ __( 'Endpoint API', 'lead-conversion' ) }
                        value={ apiEndpoint }
                        onChange={ ( val ) => setAttributes( { apiEndpoint: val } ) }
                    />
                </PanelBody>
            </InspectorControls>

            { /* Preview */ }
            <div className="lc-editor-preview">
                <div className={`lc-badge ${ctaType}`}>{ ctaType }</div>
                <h3>{ title || 'Enter title...' }</h3>
                <div className="lc-editor-description">{ description || 'Description text...' }</div>
                { ctaType === 'inline' && <div className="lc-fake-input">{ placeholder || 'Email...' }</div> }
                <div className="lc-fake-button">{ buttonText || 'Send' }</div>
            </div>
        </div>
    );
}