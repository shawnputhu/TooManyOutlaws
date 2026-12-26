# Builds the "Screens & menus" part page (p13): the How-to-shoot screen, the pre-stage map, the ending and
# Jailbreak!, the Journal, Settings, the Campaign Trail with sign-in, resuming where you left off, and the credits.
from boardlib import Page, PAGES, HERE, D, ITEMS
import make_platform as MP           # first() (first sentence of a note), COL (colours), KIND (kind words)
from make_touch import clause        # the part of a shared 'A = this; B = that' note about one name
FIX = {  # (file number, name) -> a hand-written note, for names whose comment is missing, shared or starts oddly
 (23, 'CTRL'): 'The How-to-shoot screen while open (null when closed).', (23, 'CTRLSEEN'): 'Has the player seen it at least once?',
 (23, 'CTRLS'): 'Everything the screen needs, wrapped so its 65 helpers stay private (an "IIFE").',
 (26, 'TAGS'): 'Each stage\'s one-line story on the map ("Outlaws are shooting up Main Street…").',
 (26, 'RAILCP'): 'The railroad\'s few control points across the map.',
 (26, 'drawRailCars'): 'Two rail cars coupled between the engine and the passenger car.',
 (27, 'PLAYER_O'): 'Your outfit\'s colours (hat, shirt, vest, boots, badge…).',
 (27, 'ENDING'): 'The ending film while it plays.', (27, 'RUSH'): 'A Jailbreak! run in progress.',
 (27, 'SHOP'): 'The shop between Jailbreak! bosses.', (27, 'RUSHRES'): 'The Jailbreak! results screen.',
 (27, 'PAUSEVIEW'): 'Which page of the pause menu shows (main or controls).',
 (27, 'sceneDur'): 'How long the ending\'s current scene lasts (jail, money, your ending).',
 (27, 'JAIL'): 'The jailed bosses\' lines and when each speaks.', (27, 'jailT'): 'When boss k speaks from his cell.',
 (27, 'speech'): 'A speech bubble kept on screen.', (27, 'rye'): 'Text in the Rye font.', (27, 'endCaption'): 'A big outlined caption at the top.',
 (27, 'PXF'): 'A tiny pixel font for the poker cards\' letters.', (27, 'SUIT'): 'The cards\' suit symbols.', (27, 'pat'): 'Draws one of those letters or symbols.',
 (27, 'startRush'): 'JAILBREAK! mode: all nine bosses escaped, fight them one after another.',
 (27, 'drawPauseMenu__core'): 'Draws the pause menu: the controls page or the buttons for this mode.',
 (33, 'JT'): 'The Journal\'s text by entry: JT[id][field] (built from JDATA).',
 (33, 'JPAPER'): 'The Journal\'s paper colour.', (33, 'JINK'): 'Its ink colour.',
 (33, 'wrapT'): 'Splits text into lines that fit width w.', (33, 'para'): 'Writes a wrapped paragraph.', (33, 'jTitle'): 'Writes a heading in Rye.',
 (33, 'jEntry'): 'One entry: picture, name, locked or not, and how to unlock it.',
 (33, 'jBld'): 'Picture of a building.', (33, 'jBridgePic'): 'Picture of the bridge.', (33, 'jBelt'): 'Picture of the belted outlaw.',
 (33, 'jOut'): 'Picture of an outlaw of a colour.', (33, 'jHat'): 'Picture of the hat-shot outlaw.',
 (33, 'jSpreads'): 'Builds the spreads: each one is [left page, right page].',
 (33, 'jTurn'): 'Turns d pages (+1 forward, −1 back) with a paper rustle.', (33, 'jGo'): 'Jumps straight to a spread (from contents or a tab).',
 (33, 'JSW'): 'Where a swiping finger started (swipe 70 px to turn).',
 (33, 'jBackDocs'): 'The ending documents stacked beside the closed Journal.',
 (33, 'jReplayEnding'): 'Replays an ending from its document.',
 (33, 'JTABS'): 'The chapter tabs: name and colour.', (33, 'WIDTHTABS'): 'Where the tab row ends (x).',
 (33, 'jWText'): 'A weapon\'s page text: ammo, reload, use and controls.',
 (33, 'jRange'): 'The Shooting Range\'s page.',
 (34, 'SETT'): 'The Settings panel while open (null when closed).',
 (34, 'SROWS'): 'The three volume sliders.', (34, 'STX'): 'Where the sliders start (x).', (34, 'STW'): 'How wide they are.',
 (34, 'GEAR'): 'The gear button (top right) that opens Settings.',
 (34, 'openSettings'): 'Opens Settings (starting sound, so sliders can be heard).', (34, 'closeSettings'): 'Closes Settings and saves.',
 (34, 'SRX'): 'Where the right column starts (full screen, app icon).', (34, 'SRW'): 'How wide it is.',
 (39, 'SBCFG'): 'The cloud\'s address and public key for saving past attempts.',
 (39, 'MODES'): 'The difficulty modes: gs = Gunslinger, ca = Casual.',
 (39, 'WSHORT'): 'Short names for the weapons carried on a run.',
 (39, 'fmtMS'): 'Seconds as m:ss.', (39, 'fmtDay'): 'A date as "Dec 26" (with the year if asked).',
 (39, 'TRAIL'): 'The trail map screen while open.',
 (39, 'drawMenu__core'): 'Draws the home screen menu.',
 (39, 'ACCT'): 'Your account: email, attempts from the cloud, busy.',
 (39, 'ACCT_KEY'): 'Where the sign-in session is kept on the device.', (39, 'ACCT_Q'): 'Where attempts waiting to upload are kept.',
 (39, 'acctSess'): 'Reads the sign-in session (null = signed out).', (39, 'acctSet'): 'Saves the sign-in session.',
 (39, 'acctBoot'): 'Back from the login link: picks up the sign-in from the address.',
 (39, 'acctUser'): 'Your username (shown instead of your email).',
 (39, 'ACCT_OPEN'): 'Is the sign-in window open?', (39, 'acctCss'): 'Adds the sign-in window\'s styles once.',
 (39, 'acctClose'): 'Closes the sign-in window.', (39, 'acctOpen'): 'Opens it: email and username, then a login link (no password).',
 (65, 'RSM'): 'Resume settings: save keys and how often to save (every 3 s).',
 (65, 'rsmSer'): 'Turns the game state into savable data (shared objects stay shared).',
 (65, 'RSM_FN'): 'Marker for "a function was here" (can\'t be saved).', (65, 'RSM_X'): 'Marker for "a special object was here".',
 (65, 'rsmHide'): 'Pauses and saves the moment the game is hidden.',
 (65, 'update'): 'Keeps saving while playing; forgets the save when you leave the stage.',
 (65, 'WL'): 'The screen wake lock (stops the phone dimming).',
 (65, 'introStart'): 'Asks for the wake lock when the opening starts.',
 (65, 'introEnd'): 'On launch: brings back a saved game after the opening.',
 (67, 'CREDITS_SONG'): 'The credits\' music track.', (67, 'CREDITS_LEN'): 'The song\'s length (152.8 s).',
 (67, 'creditsLen'): 'How long the credits roll (about twice as fast as the song now).',
 (67, 'updEnding'): 'In ending scene 4, runs the credits instead.', (67, 'drawEnding'): 'In scene 4, draws the credits instead.',
 (67, 'screenTrack'): 'Reports the credits screen to the music.',
}
COL = dict(MP.COL, step='purple')
P = Page('p13', 7, 1663, {})   # page p13, part 7 (Screens & menus), element ids start at e1663
P.header('Screens & menus: everything around the stages',
 '8 files of the older game code. Top row: the **How to shoot** screen, the **map** before each stage, **Settings**, **resuming** where you left off, and the **credits**. Bottom row: the **ending** film, **Jailbreak!** and the pause menu; the **Journal** (a field book that fills in as you play); and the **Campaign Trail** home screen with past attempts and **sign-in** (attempts saved to the cloud). In Unity: each screen becomes a UI Canvas (or a scene), the Journal a set of UI pages, sign-in a web request service.')
def file_section(num, x, y, w=340):
    """One file's section: each top-level name as a coloured block, with its note for this file. Returns the bottom y."""
    fi = next(i for i, f in enumerate(D['files']) if f['path'].startswith('src/legacy/%03d' % num))
    rows = [(i, it) for i, it in enumerate(ITEMS) if it['f'] == fi and it['p'] == -1]
    title = D['files'][fi]['path'].split('/')[-1].replace('.js', '')
    title = title if len(title) < 34 else title[:32] + '…'
    h = 24 + len(rows) * 64 + 16
    P.sec['f%d' % num] = P.add(type='container', x=x, y=y, w=w, h=h, text=title)
    for k, (i, it) in enumerate(rows):
        inside = sum(1 for c in ITEMS if c['p'] == i)
        kind = 'step (joins the %s pipeline)' % it['n'] if it['k'] == 'step' else MP.KIND.get(it['k'], it['k']) + (' (%d inside)' % inside if inside else '')
        c = it.get('c') or it.get('cg')
        note = FIX.get((num, it['n'])) or clause(it['n'], c) or MP.first(c)
        P.block(x + 24, y + 24 + k * 64, w - 48, 56, COL[it['k']], '**%s** · %s\n%s' % (it['n'], kind, note))
    return y + h
b = max(file_section(n, k * 540, 0) for k, n in enumerate([23, 26, 34, 65, 67]))
for k, n in enumerate([27, 33, 39]): file_section(n, k * 540, b + 240)
P.arrow('f26', 'f39', 'bottom', 'top', 'the trail reuses the map drawing')
P.arrow('f33', 'f26', 'top', 'bottom', 'the Journal\'s map too')
P.arrow('f67', 'f27', 'bottom', 'top', 'credits are ending scene 4')
P.add(type='text', x=1620, y=b + 240, wrap=520, size='small', text='**Resume, in simple terms (065):** every 3 seconds while you play, the whole game state is copied into savable data and kept on the device. Functions and pictures can\'t be saved, so they are marked and swapped back for the real ones when you return (within 7 days).')
pages = dict(PAGES)
for pid, nm, at in [('p6', 'Game content', 6), ('p7', 'Bridge', 7), ('p8', 'Platform & core', 8), ('p9', 'Stages & bosses', 9),
                    ('p10', 'Art & drawing', 10), ('p11', 'Game modes', 11), ('p12', 'Touch, debug & tuning', 12), ('p13', 'Screens & menus', 13)]:
    pages[pid] = {'name': nm, 'at': at, 'parent': 'p1'}
P.write(HERE + '/docs13', pages)
