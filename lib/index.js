/**
 * @dsh-local/cordis-panel-tools — host half.
 *
 * Pure UI plugin: the empty apply exists so the package appears as a row in
 * the host cordis.yml / Loader and is scanned by the client-modules node half.
 * The browser half ships via exports["./client"], discovered through the
 * package.json `dsh.client` declaration.
 */
export function apply() {}
