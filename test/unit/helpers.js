// Navigation helper for the test iframe. Queues navigation actions and
// callbacks, then executes them serially with respect to async. This is to
// avoid deep nesting of callbacks in tests.
//
// If a `then`able object is returned from a callback, then the navigation will
// resume only after the promise has been resolved.
//
// After last successful navigation, asyncTest is automatically resumed.
//
// Usage:
//
//   navigate(this.frame)
//   .pjax(pjaxOptions, function(frame){ ... }
//   .back(-1, function(frame){ ... }
//
function navigate(frame) {
  var queue = []
  var api = {}

  api.pjax = function(options, callback) {
    queue.push([options, callback])
    return api
  }
  api.back = api.pjax

  var workOff = function() {
    var item = queue.shift()
    if (!item) {
      start()
      return
    }

    var target = item[0], callback = item[1]

    frame.$(frame.document).one("pjax:end", function() {
      var promise = callback && callback(frame)
      if (promise && typeof promise.then == "function") promise.then(workOff)
      else setTimeout(workOff, 0)
    })

    if (typeof target == "number") {
      frame.history.go(target)
    } else {
      frame.$.pjax(target)
    }
  }

  setTimeout(workOff, 0)

  return api
}

// URL of /echo.html, which responds with the given body, type, status and
// pjax_url (X-PJAX-URL header).
function echoURL(params) {
  return "/echo.html?" + $.param(params)
}

// The test server under a second hostname, which the browser treats as
// another origin.
function otherOriginURL(path) {
  var host = location.hostname === "localhost" ? "127.0.0.1" : "localhost"
  return location.protocol + "//" + host + ":" + location.port + path
}

// Script that counts its runs in the test runner window. Wait for any
// navigation to settle before asserting the count stays at zero.
var runCountScript = "top.runCount=(top.runCount||0)+1"

function expectNoRuns() {
  window.runCount = 0
  setTimeout(function() {
    equal(window.runCount, 0)
    start()
  }, 700)
}

// A poor man's Promise implementation. Only resolvable promises with no
// reject/catch support.
function PoorMansPromise(setup) {
  var result, callback, i = 0, callbacks = []
  setup(function(_result) {
    result = _result
    while (callback = callbacks[i++]) callback(result)
  })
  this.then = function(done) {
    if (i == 0) callbacks.push(done)
    else setTimeout(function(){ done(result) }, 0)
    return this
  }
}
