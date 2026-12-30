const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const SITE = path.join(__dirname, '..', '_site');
const PAGES = ['index.html', 'privacy/index.html', '404.html'];

const REQUIRED_LINKS = [
    ['About GSA', 'https://www.gsa.gov/about-gsa'],
    ['Accessibility statement', 'https://www.gsa.gov/website-information/accessibility-statement'],
    ['FOIA requests', 'https://www.gsa.gov/reference/freedom-of-information-act-foia'],
    ['No FEAR Act data', 'https://www.gsa.gov/reference/civil-rights-programs/the-no-fear-act'],
    ['Office of the Inspector General', 'https://www.gsaig.gov'],
    ['Performance reports', 'https://www.gsa.gov/about-gsa/newsroom/budget-and-performance'],
    ['Privacy policy', 'https://www.gsa.gov/website-information/website-policies#privacy'],
];

const text = (markup) => markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const footerOf = (page) => {
    const html = fs.readFileSync(path.join(SITE, page), 'utf8');
    const footers = html.match(/<footer\b[\s\S]*?<\/footer>/g) || [];
    assert.equal(footers.length, 1, `${page} should have exactly one footer`);
    return footers[0];
};

describe('GSA Identifier footer', () => {
    for (const page of PAGES) {
        describe(page, () => {
            const footer = footerOf(page);

            it('shows the GSA seal, the domain and the powered-by wording', () => {
                assert.match(footer, /<img[^>]+src="\/assets\/img\/gsa-seal-white\.svg"[^>]+alt="GSA seal"/);
                const domain = footer.match(/<p class="usa-identifier__identity-domain">([\s\S]*?)<\/p>/);
                assert.ok(domain, 'domain paragraph is missing');
                assert.equal(text(domain[1]), 'resources.data.gov');
                assert.ok(text(footer).includes('Powered by the U.S. General Services Administration'));
            });

            it('omits the old GSA wording, TTS and the starmark', () => {
                assert.doesNotMatch(text(footer), /An official website of/i);
                assert.doesNotMatch(text(footer), /\bTTS\b|Technology Transformation Services/i);
                assert.doesNotMatch(footer, /gsa-logo\.png/);
            });

            it('lists the required links in order', () => {
                const nav = footer.match(/<nav\b[^>]*aria-label="Important links"[\s\S]*?<\/nav>/);
                assert.ok(nav, 'Important links nav is missing');
                const links = [...nav[0].matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
                assert.deepEqual(
                    links.map(([, href, label]) => [text(label), href]),
                    REQUIRED_LINKS,
                );
            });

            it('links to USA.gov', () => {
                assert.ok(text(footer).includes('Looking for U.S. government information and services?'));
                assert.match(footer, /<a\b[^>]*href="https:\/\/www\.usa\.gov\/"[^>]*>\s*Visit USA\.gov/);
            });
        });
    }

    it('ships the seal with the site', () => {
        assert.ok(fs.existsSync(path.join(SITE, 'assets', 'img', 'gsa-seal-white.svg')));
    });

    it('keeps the footer at the bottom of short pages', () => {
        const css = fs.readFileSync(path.join(SITE, 'assets', 'uswds', 'css', 'styles.css'), 'utf8');
        assert.ok(/body\s*\{[^}]*min-height:\s*100vh/.test(css), 'body needs min-height: 100vh');
        assert.ok(/body\s*\{[^}]*flex-direction:\s*column/.test(css), 'body needs a column flex layout');
        assert.ok(/\[role=["']?main["']?\]\s*\{[^}]*flex:\s*1 0 auto/.test(css), 'main content needs to grow');
    });
});
