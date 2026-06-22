(function () {
  var DATA_KEY = 'tesla_site_settings';
  var SUB_KEY = 'tesla_payment_submissions';

  var d = window.__DATA__;
  if (d) {
    if (d.settings && d.settings.length) {
      try { localStorage.setItem(DATA_KEY, JSON.stringify(d.settings)); } catch (e) {}
    }
    if (d.submissions && d.submissions.length) {
      try { localStorage.setItem(SUB_KEY, JSON.stringify(d.submissions)); } catch (e) {}
    }
  }

  var origSetItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (key, value) {
    origSetItem.call(this, key, value);
    if (key === DATA_KEY || key === SUB_KEY) {
      var k = key === DATA_KEY ? 'tesla_site_settings' : 'tesla_payment_submissions';
      try {
        var v = JSON.parse(value);
        fetch('/api/data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: k, value: v })
        });
      } catch (e) {}
    }
  };
})();
