/** 部分输入法在选词期间只通过 229 标识正在合成的按键。 */
export function isComposingKey(event: KeyboardEvent) {
  return event.isComposing || event.keyCode === 229
}
