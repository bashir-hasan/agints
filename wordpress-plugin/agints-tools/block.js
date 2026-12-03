/* Agints tool block for the WordPress block editor. Plain JavaScript, no build step. */
(function (blocks, element, components, blockEditor, ServerSideRender, i18n) {
  var el = element.createElement, __ = i18n.__;
  blocks.registerBlockType('agints/tool', {
    apiVersion: 2,
    title: __('Agints tool', 'agints-tools'),
    description: __('A private tool that runs in your visitors\' browsers. Files are never uploaded.', 'agints-tools'),
    icon: 'lock',
    category: 'embed',
    keywords: ['pdf', 'sign', 'compress', 'privacy', 'agints'],
    attributes: { tool: { type: 'string', default: 'sign-pdf' }, height: { type: 'number', default: 900 } },
    edit: function (props) {
      var a = props.attributes, set = props.setAttributes;
      return el('div', blockEditor.useBlockProps(),
        el(blockEditor.InspectorControls, null,
          el(components.PanelBody, { title: __('Tool', 'agints-tools') },
            el(components.SelectControl, { label: __('Tool', 'agints-tools'), value: a.tool, options: window.agintsTools || [], onChange: function (v) { set({ tool: v }); } }),
            el(components.RangeControl, { label: __('Height (pixels)', 'agints-tools'), value: a.height, min: 300, max: 2000, step: 50, onChange: function (v) { set({ height: v }); } }))),
        el(components.Placeholder, { icon: 'lock', label: __('Agints tool', 'agints-tools'), instructions: __('Shows on your page as:', 'agints-tools') + ' ' + ((window.agintsTools || []).filter(function (t) { return t.value === a.tool; })[0] || { label: a.tool }).label },
          el(components.SelectControl, { value: a.tool, options: window.agintsTools || [], onChange: function (v) { set({ tool: v }); }, __nextHasNoMarginBottom: true })));
    },
    save: function () { return null; }
  });
})(window.wp.blocks, window.wp.element, window.wp.components, window.wp.blockEditor, window.wp.serverSideRender, window.wp.i18n);
