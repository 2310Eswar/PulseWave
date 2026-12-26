import '@testing-library/jest-dom';

// jsdom does not implement HTMLMediaElement play/pause/load natively
window.HTMLMediaElement.prototype.play = function () {
  return Promise.resolve();
};
window.HTMLMediaElement.prototype.pause = function () {};
window.HTMLMediaElement.prototype.load = function () {};
