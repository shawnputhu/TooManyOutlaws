# Shared helpers for the code map's part pages: blocks coloured by type, class sections, loose-name sections, arrows.
# Each part page script makes a Page, adds sections, then writes one JSON file per element plus the pages list.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(HERE + '/../data.json'))   # the code map (build/tools/codemap.mjs)
ITEMS = D['items']
BOARD = 'https://claude.ai/artifact/4BXNmUvkbQd6aRRVtay1Qw'

class Page:
    """One whiteboard page being built: its id, the code-map part it shows, its notes, and its elements."""
    def __init__(self, page, part, first_id, notes):
        self.page, self.part, self.notes = page, part, notes   # board page id, code-map part number, name -> note
        self.els, self.n, self.sec = {}, first_id - 1, {}       # elements, last id number used, section ids by key

    def add(self, **e):
        """Adds one element on this page; returns its id."""
        self.n += 1; i = 'e%d' % self.n; e['page'] = self.page; self.els[i] = e; return i

    def block(self, x, y, w, h, color, text):
        """A name block: coloured by type, small left-aligned words."""
        return self.add(type='shape', kind='rounded', x=x, y=y, w=w, h=h, color=color, size='small', textAlign='left', text=text)

    def find(self, name, kinds=('class',)):
        """The id of the item in this part with this name and kind."""
        return next(i for i, it in enumerate(ITEMS) if it['n'] == name and it['k'] in kinds and D['files'][it['f']]['part'] == self.part)

    def kids(self, pid):
        """(properties, methods) of a class or object, in source order, constructor first."""
        ks = [i for i, it in enumerate(ITEMS) if it['p'] == pid]
        return ([i for i in ks if ITEMS[i]['k'] == 'property'],
                sorted([i for i in ks if ITEMS[i]['k'] in ('method', 'constructor')], key=lambda i: (ITEMS[i]['k'] != 'constructor', ITEMS[i]['l'])))

    def label(self, i):
        """Block words for a member: name, kind, note."""
        it = ITEMS[i]; par = ITEMS[it['p']]['n']
        kind = 'constructor' if it['k'] == 'constructor' else ('getter' if it.get('g') == 'get' else ('static ' if it.get('s') else '') + ('private ' if it['n'].startswith('_') else '') + ('property' if it['k'] == 'property' else 'method'))
        return '**%s** · %s\n%s' % (it['n'], kind, self.notes.get(par + '.' + it['n'], ''))

    def section(self, name, x, y, wide=False, extra='', kinds=('class',), kind_word='class'):
        """A class (or object) section: blue header, then members (two columns if wide). Returns its bottom y."""
        cid = self.find(name, kinds); it = ITEMS[cid]; f = D['files'][it['f']]['path'].split('/', 1)[1]
        props, meths = self.kids(cid)
        w = 700 if wide else 340; bw = 320 if wide else 292
        rows = max(len(props), len(meths)) if wide else len(props) + len(meths)
        h = 100 + rows * 64 + 16 if rows else 112
        self.sec[name] = self.add(type='container', x=x, y=y, w=w, h=h, text='%s · %s%s' % (name, f, extra))
        self.block(x + 24, y + 24, w - 48, 64, 'blue', '**%s** · %s%s\n%s' % (name, kind_word, (' (built on ' + it['x'] + ')') if it.get('x') else '', self.notes.get(name, '')))
        if wide:
            for k, i in enumerate(props): self.block(x + 24, y + 100 + k * 64, bw, 56, 'yellow', self.label(i))
            for k, i in enumerate(meths): self.block(x + 356, y + 100 + k * 64, bw, 56, 'green', self.label(i))
        else:
            for k, i in enumerate(meths + props): self.block(x + 24, y + 100 + k * 64, bw, 56, 'yellow' if ITEMS[i]['k'] == 'property' else 'green', self.label(i))
        return y + h

    def free(self, key, title, x, y, rows, w=340):
        """A section of loose names: rows = [(colour, name, kind word)]. Returns its bottom y."""
        h = 24 + len(rows) * 64 + 16
        self.sec[key] = self.add(type='container', x=x, y=y, w=w, h=h, text=title)
        for k, (c, nm, kind) in enumerate(rows): self.block(x + 24, y + 24 + k * 64, w - 48, 56, c, '**%s** · %s\n%s' % (nm, kind, self.notes.get(nm, '')))
        return y + h

    def arrow(self, a, b, fs, ts, lbl=None):
        """An arrow between two sections (by key)."""
        e = {'type': 'arrow', 'from': self.sec[a], 'to': self.sec[b], 'fromSide': fs, 'toSide': ts}
        if lbl: e['label'] = lbl
        return self.add(**e)

    def header(self, title, desc, key_w=280, y=-330):
        """Title, description and the colour key at the top of the page."""
        self.add(type='text', x=0, y=y, text=title, size='title')
        self.add(type='text', x=0, y=y + 74, wrap=1700, text=desc + ' Back to the [@Overview](%s#page-p1).' % BOARD)
        for k, (c, t) in enumerate([('blue', 'Class or object'), ('yellow', 'Property, variable or constant'), ('green', 'Method or function')]):
            self.add(type='shape', kind='rounded', x=k * (key_w + 16), y=y + 200, w=key_w, h=40, color=c, size='small', text=t)

    def write(self, out, pages):
        """Writes each element as a JSON file in out/, the pages list, and a batch list file per 50 elements."""
        os.makedirs(out, exist_ok=True)
        for i, e in self.els.items(): json.dump(e, open(out + '/' + i + '.json', 'w'))
        json.dump({'pages': pages}, open(out + '/pages.json', 'w'))
        ids = sorted(self.els, key=lambda s: int(s[1:]))
        for k in range(0, len(ids), 50):
            json.dump([{'op': 'set', 'path': 'elements/' + i, 'file_path': out + '/' + i + '.json'} for i in ids[k:k + 50]], open(out + '/batch%d.json' % (k // 50), 'w'))
        print(len(ids), ids[0], ids[-1])

PAGES = {'p1': {'name': 'Overview', 'at': 1, 'parent': None}, 'p2': {'name': 'Follow one shot', 'at': 2, 'parent': None},
         'p3': {'name': 'Code Explorer', 'at': 3, 'parent': None}, 'p4': {'name': 'Engine core', 'at': 4, 'parent': 'p1'},
         'p5': {'name': 'Shooter kit', 'at': 5, 'parent': 'p1'}}
