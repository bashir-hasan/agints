<?php
/**
 * Plugin Name:       Agints Tools
 * Plugin URI:        https://agints.tech
 * Description:       Add private Agints tools (sign PDF, compress PDF, redact, photo privacy and more) to your pages. Visitors' files stay on their own device and are never uploaded.
 * Version:           1.0.0
 * Requires at least: 6.0
 * Requires PHP:      7.4
 * Author:            Agints
 * Author URI:        https://agints.tech
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       agints-tools
 */

if (!defined('ABSPATH')) exit;

define('AGINTS_TOOLS_VERSION', '1.0.0');

/** Tool list: slug => name. Generated when you downloaded the plugin. */
function agints_tools_list() {
    return /*TOOLS*/ array('sign-pdf' => 'Sign PDF') /*END*/;
}
function agints_tools_base() {
    $b = get_option('agints_tools_base', /*BASE*/ 'https://agints.tech' /*END*/);
    return untrailingslashit(esc_url_raw($b ? $b : 'https://agints.tech'));
}

/* ---------- Settings page ---------- */
add_action('admin_menu', function () {
    add_options_page(__('Agints Tools', 'agints-tools'), __('Agints Tools', 'agints-tools'), 'manage_options', 'agints-tools', 'agints_tools_settings_page');
});
add_action('admin_init', function () {
    register_setting('agints_tools', 'agints_tools_key', array('type' => 'string', 'sanitize_callback' => function ($v) { return preg_replace('/[^a-f0-9]/', '', strtolower((string)$v)); }, 'default' => ''));
    register_setting('agints_tools', 'agints_tools_base', array('type' => 'string', 'sanitize_callback' => 'esc_url_raw', 'default' => 'https://agints.tech'));
});
function agints_tools_settings_page() {
    if (!current_user_can('manage_options')) return;
    $key = get_option('agints_tools_key', '');
    $host = wp_parse_url(home_url(), PHP_URL_HOST);
    ?>
    <div class="wrap">
      <h1><?php esc_html_e('Agints Tools', 'agints-tools'); ?></h1>
      <p><?php esc_html_e('Agints tools run in your visitors\' browsers. Their files are never uploaded to Agints or to your website.', 'agints-tools'); ?></p>
      <form method="post" action="options.php">
        <?php settings_fields('agints_tools'); ?>
        <table class="form-table" role="presentation">
          <tr><th scope="row"><label for="agints_tools_key"><?php esc_html_e('Embed key', 'agints-tools'); ?></label></th>
            <td><input name="agints_tools_key" id="agints_tools_key" type="text" class="regular-text code" value="<?php echo esc_attr($key); ?>" autocomplete="off">
            <p class="description"><?php
              /* translators: %s: this website's domain */
              printf(esc_html__('Find it in your Agints account under "Embed on your website" (Business plan). Also add %s to the allowed websites there.', 'agints-tools'), '<code>' . esc_html($host) . '</code>');
            ?></p></td></tr>
          <tr><th scope="row"><label for="agints_tools_base"><?php esc_html_e('Agints address', 'agints-tools'); ?></label></th>
            <td><input name="agints_tools_base" id="agints_tools_base" type="url" class="regular-text code" value="<?php echo esc_attr(agints_tools_base()); ?>"></td></tr>
        </table>
        <?php submit_button(); ?>
      </form>
      <h2><?php esc_html_e('How to add a tool', 'agints-tools'); ?></h2>
      <p><?php esc_html_e('In the block editor, add the "Agints tool" block and choose a tool. Or use a shortcode:', 'agints-tools'); ?></p>
      <p><code>[agints tool="sign-pdf"]</code> &nbsp; <code>[agints tool="compress-pdf" height="700"]</code></p>
      <p><?php esc_html_e('Available tools:', 'agints-tools'); ?> <code><?php echo esc_html(implode(', ', array_keys(agints_tools_list()))); ?></code></p>
    </div>
    <?php
}
add_filter('plugin_action_links_' . plugin_basename(__FILE__), function ($links) {
    array_unshift($links, '<a href="' . esc_url(admin_url('options-general.php?page=agints-tools')) . '">' . esc_html__('Settings', 'agints-tools') . '</a>');
    return $links;
});

/* ---------- Output ---------- */
function agints_tools_render($atts) {
    $atts = shortcode_atts(array('tool' => 'sign-pdf', 'height' => '900'), (array)$atts, 'agints');
    $tools = agints_tools_list();
    $tool = sanitize_key($atts['tool']);
    $key = get_option('agints_tools_key', '');
    if (!isset($tools[$tool])) return current_user_can('edit_posts') ? '<p><em>' . esc_html__('Agints: unknown tool.', 'agints-tools') . '</em></p>' : '';
    if ($key === '') return current_user_can('edit_posts') ? '<p><em>' . esc_html__('Agints: add your embed key in Settings → Agints Tools.', 'agints-tools') . '</em></p>' : '';
    $height = max(300, min(3000, (int)$atts['height']));
    $src = agints_tools_base() . '/embed/' . rawurlencode($tool) . '?k=' . rawurlencode($key);
    return '<div class="agints-tool"><iframe src="' . esc_url($src) . '" title="' . esc_attr($tools[$tool]) . '" style="width:100%;height:' . $height . 'px;border:0;display:block" loading="lazy" allow="camera; microphone; clipboard-write" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>';
}
add_shortcode('agints', 'agints_tools_render');

/* ---------- Block (no build step: plain JavaScript, rendered by PHP) ---------- */
add_action('init', function () {
    wp_register_script('agints-tools-block', plugins_url('block.js', __FILE__), array('wp-blocks', 'wp-element', 'wp-components', 'wp-block-editor', 'wp-server-side-render', 'wp-i18n'), AGINTS_TOOLS_VERSION, true);
    $opts = array(); foreach (agints_tools_list() as $slug => $name) $opts[] = array('value' => $slug, 'label' => $name);
    wp_add_inline_script('agints-tools-block', 'window.agintsTools = ' . wp_json_encode($opts) . ';', 'before');
    register_block_type('agints/tool', array(
        'api_version' => 2,
        'editor_script' => 'agints-tools-block',
        'attributes' => array('tool' => array('type' => 'string', 'default' => 'sign-pdf'), 'height' => array('type' => 'number', 'default' => 900)),
        'render_callback' => function ($a) { return agints_tools_render(array('tool' => $a['tool'] ?? 'sign-pdf', 'height' => $a['height'] ?? 900)); },
    ));
});
