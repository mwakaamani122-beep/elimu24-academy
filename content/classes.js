/*
 * Class list and content registry. Load this file BEFORE the content/form*.js files.
 *
 * To add content for a class (for example Grade 5), copy content/form1.js to content/grade5.js,
 * change the id in ELIMU.addContent("grade5", ...), replace the subjects and questions,
 * then add a <script> line for it in index.html and the file name in sw.js.
 */
window.ELIMU = window.ELIMU || {};
(function (E) {
  var defs = [
    ["Lower Primary", [["g1", "Grade 1"], ["g2", "Grade 2"], ["g3", "Grade 3"]]],
    ["Upper Primary", [["g4", "Grade 4"], ["g5", "Grade 5"], ["g6", "Grade 6"]]],
    ["Junior School", [["g7", "Grade 7"], ["g8", "Grade 8"], ["g9", "Grade 9"]]],
    ["Senior School", [["g10", "Grade 10"], ["g11", "Grade 11"], ["g12", "Grade 12"]]],
    ["High School (8-4-4)", [["form1", "Form 1"], ["form2", "Form 2"], ["form3", "Form 3"], ["form4", "Form 4"]]]
  ];

  E.levels = defs.map(function (d) {
    return { name: d[0], classes: d[1].map(function (c) { return { id: c[0], name: c[1], level: d[0] }; }) };
  });
  E.classes = [];
  E.levels.forEach(function (l) { E.classes = E.classes.concat(l.classes); });

  E.content = {};
  E.addContent = function (id, data) {
    if (E.content[id]) { E.content[id].subjects = E.content[id].subjects.concat(data.subjects); } else { E.content[id] = data; }
  };
  E.hasContent = function (id) { return !!(E.content[id] && E.content[id].subjects && E.content[id].subjects.length); };
  E.classById = function (id) { return E.classes.filter(function (c) { return c.id === id; })[0] || null; };
})(window.ELIMU);