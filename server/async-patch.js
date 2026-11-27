const Layer = require('express/lib/router/layer');
const orig = Layer.prototype.handle_request;
Layer.prototype.handle_request = function (req, res, next) {
  try { const r = orig.call(this, req, res, next); if (r && r.catch) r.catch(next); }
  catch (e) { next(e); }
};
