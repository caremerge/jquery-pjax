if ($.support.pjax) {
  module("$.fn.pjax", {
    setup: function() {
      var self = this
      stop()
      window.iframeLoad = function(frame) {
        self.frame = frame
        window.iframeLoad = $.noop
        start()
      }
      $("#qunit-fixture").append("<iframe src='home.html'>")
    },
    teardown: function() {
      delete window.iframeLoad
    }
  })


  asyncTest("pushes new url", function() {
    var frame = this.frame

    frame.$("#main").pjax("a").on("pjax:end", function() {
      equal(frame.location.pathname, "/dinosaurs.html")
      start()
    })

    frame.$("a[href='/dinosaurs.html']").click()
  })

  asyncTest("replaces container html from response data", function() {
    var frame = this.frame

    frame.$("#main").pjax("a").on("pjax:end", function() {
      equal(frame.$("iframe").attr('title'), "YouTube video player")
      start()
    })

    frame.$("a[href='/dinosaurs.html']").click()
  })

  asyncTest("sets title to response title tag", function() {
    var frame = this.frame

    frame.$("#main").pjax("a").on("pjax:end", function() {
      equal(frame.document.title, "dinosaurs")
      start()
    })

    frame.$("a[href='/dinosaurs.html']").trigger('click')
  })


  asyncTest("uses second argument as container", function() {
    var frame = this.frame

    frame.$("body").pjax("a", "#main").on("pjax:end", "#main", function() {
      equal(frame.location.pathname, "/dinosaurs.html")
      start()
    })

    frame.$("a[href='/dinosaurs.html']").click()
  })

  asyncTest("uses second argument as options", function() {
    var frame = this.frame

    frame.$("#main").pjax("a", {push: true}).on("pjax:end", function() {
      equal(frame.location.pathname, "/dinosaurs.html")
      start()
    })

    frame.$("a[href='/dinosaurs.html']").click()
  })

  asyncTest("uses second argument as container and third as options", function() {
    var frame = this.frame

    frame.$("body").pjax("a", "#main", {push: true}).on("pjax:end", function() {
      equal(frame.location.pathname, "/dinosaurs.html")
      start()
    })

    frame.$("a[href='/dinosaurs.html']").click()
  })


  asyncTest("defaults to data-pjax container", function() {
    var frame = this.frame

    frame.$("a").attr('data-pjax', "#main")

    frame.$("body").pjax("a")

    frame.$("#main").on("pjax:end", function() {
      equal(frame.location.pathname, "/dinosaurs.html")
      start()
    })

    frame.$("a[href='/dinosaurs.html']").click()
  })

  asyncTest("sets relatedTarget to clicked element", function() {
    var frame = this.frame

    frame.$("#main").pjax("a")

    var link = frame.$("a[href='/dinosaurs.html']")[0]

    frame.$("#main").on("pjax:end", function(event, xhr, options) {
      equal(link, event.relatedTarget)
      start()
    })

    frame.$(link).click()
  })


  asyncTest("doesn't ignore left click", function() {
    var frame = this.frame

    frame.$("#main").pjax("a")

    var event = frame.$.Event('click')
    event.which = 0
    frame.$("a[href='/dinosaurs.html']").trigger(event)
    ok(event.isDefaultPrevented())

    start()
  })

  asyncTest("ignores middle clicks", function() {
    var frame = this.frame

    frame.$("#main").pjax("a")

    var event = frame.$.Event('click')
    event.which = 3
    frame.$("a[href='/dinosaurs.html']").trigger(event)
    ok(!event.isDefaultPrevented())

    start()
  })

  asyncTest("ignores command clicks", function() {
    var frame = this.frame

    frame.$("#main").pjax("a")

    var event = frame.$.Event('click')
    event.metaKey = true
    frame.$("a[href='/dinosaurs.html']").trigger(event)
    ok(!event.isDefaultPrevented())

    start()
  })

  asyncTest("ignores ctrl clicks", function() {
    var frame = this.frame

    frame.$("#main").pjax("a")

    var event = frame.$.Event('click')
    event.ctrlKey = true
    frame.$("a[href='/dinosaurs.html']").trigger(event)
    ok(!event.isDefaultPrevented())

    start()
  })

  asyncTest("ignores cross origin links", function() {
    var frame = this.frame

    frame.$("#main").pjax("a")

    var event = frame.$.Event('click')
    frame.$("a[href='https://www.google.com/']").trigger(event)
    notEqual(event.result, false)

    start()
  })

  asyncTest("ignores same page anchors", function() {
    var event, frame = this.frame

    frame.$("#main").pjax("a")

    event = frame.$.Event('click')
    frame.$("a[href='#main']").trigger(event)
    equal(event.isDefaultPrevented(), false)

    event = frame.$.Event('click')
    frame.$("a[href='#']").trigger(event)
    equal(event.isDefaultPrevented(), false)

    start()
  })

  asyncTest("ignores same page anchors from URL that has hash", function() {
    var event, frame = this.frame

    frame.window.location = "#foo"
    frame.$("#main").pjax("a")

    event = frame.$.Event('click')
    frame.$("a[href='#main']").trigger(event)
    equal(event.isDefaultPrevented(), false)

    event = frame.$.Event('click')
    frame.$("a[href='#']").trigger(event)
    equal(event.isDefaultPrevented(), false)

    start()
  })

  asyncTest("ignores event with prevented default", function() {
    var frame = this.frame
    var eventIgnored = true

    frame.$("#main").pjax("a").on("pjax:click", function() {
      eventIgnored = false
    })
    frame.$("a[href='/dinosaurs.html']").on("click", function(event) {
      event.preventDefault()
      setTimeout(function() {
        ok(eventIgnored, "Event with prevented default ignored")
        start()
      }, 10)
    })

    frame.$("a[href='/dinosaurs.html']").click()
  })

  asyncTest("triggers pjax:click event from link", function() {
    var frame = this.frame

    frame.$("#main").pjax("a").on("pjax:click", function(event, options) {
      ok(event)
      ok(options.container.is('#main'))
      ok(options.url.match("/dinosaurs.html"))
      start()
    })

    frame.$("a[href='/dinosaurs.html']").click()
  })

  asyncTest("triggers pjax:clicked event from link", function() {
    var frame = this.frame

    frame.$("#main").pjax("a").on("pjax:clicked", function(event, options) {
      ok(event)
      ok(options.container.is('#main'))
      ok(options.url.match("/dinosaurs.html"))
      start()
    })

    frame.$("a[href='/dinosaurs.html']").click()
  })

  asyncTest("data-pjax accepts a selector with a child combinator", function() {
    var frame = this.frame

    frame.$("a").attr('data-pjax', "body > #main")

    frame.$("body").pjax("a")

    frame.$("#main").on("pjax:end", function() {
      equal(frame.location.pathname, "/dinosaurs.html")
      start()
    })

    frame.$("a[href='/dinosaurs.html']").click()
  })

  function markupContainer(frame) {
    var calls = 0
    frame.window.markupContainerLoaded = function() { calls += 1 }
    return {
      value: '<img src="/missing.png" onerror="window.markupContainerLoaded()">',
      calls: function() { return calls }
    }
  }

  function assertNotEvaluated(markup) {
    setTimeout(function() {
      equal(markup.calls(), 0, "data-pjax markup is not evaluated")
      start()
    }, 500)
  }

  function appendLink(frame, markup) {
    var link = frame.$("<a>", { "class": "markup-container", href: "/hello.html", text: "hello" })
    return link.attr("data-pjax", markup.value).appendTo(frame.$("body"))
  }

  asyncTest("does not evaluate markup in data-pjax", function() {
    var frame = this.frame
    var markup = markupContainer(frame)
    var link = appendLink(frame, markup)

    frame.$("body").pjax("a.markup-container")

    raises(function() { link.trigger("click") }, /invalid pjax container selector/)
    assertNotEvaluated(markup)
  })

  asyncTest("$.pjax.click does not evaluate markup in data-pjax", function() {
    var frame = this.frame
    var markup = markupContainer(frame)
    var link = appendLink(frame, markup)

    frame.$(frame.document).on("click", "a.markup-container", frame.$.pjax.click)

    raises(function() { link.trigger("click") }, /invalid pjax container selector/)
    assertNotEvaluated(markup)
  })

  asyncTest("$.pjax.submit does not evaluate markup in data-pjax", function() {
    var frame = this.frame
    var markup = markupContainer(frame)
    var form = frame.$("<form>", { "class": "markup-container", action: "/env.html", method: "GET" })
      .attr("data-pjax", markup.value)
      .appendTo(frame.$("body"))
    form[0].submit = function() {}

    frame.$(frame.document).on("submit", "form.markup-container", frame.$.pjax.submit)

    raises(function() { form.trigger("submit") }, /invalid pjax container selector/)
    assertNotEvaluated(markup)
  })
}
