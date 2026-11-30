// Code-behind module for HarnessSlowReady.razor (integration tests, CAC-003).
// init() waits until the page calls window.__releaseSlowReady(); ready() logs the instance label.
export default () => ({
  state: 'init',

  async init() {
    const gates = (window.__slowReadyGates ??= []);
    await new Promise(resolve => gates.push(resolve));
    this.state = 'init done';
  },

  ready() {
    this.state = 'ready';
    (window.__slowReadyLog ??= []).push(`${this.$props.Label}:${this.$el.isConnected ? 'connected' : 'detached'}`);
  },

  destroy() {
    (window.__slowReadyDestroyed ??= []).push(this.$props.Label);
  },
});
