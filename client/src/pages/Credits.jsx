import { PHOTO_CREDITS } from '../data/photoCredits.js'

export default function Credits() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">Photo credits</h1>
      <p className="mt-3 max-w-prose leading-relaxed text-ink-soft">
        These photos come from Wikimedia Commons and are used under free licenses. We cropped and resized
        them for the shop; the license applies to our edited versions too. Thank you to the photographers
        and museums who shared them.
      </p>

      <ul className="mt-8 divide-y divide-line border-y border-line">
        {PHOTO_CREDITS.map((credit) => (
          <li key={credit.source} className="py-4 text-sm">
            <p className="font-medium text-ink">{credit.usedFor}</p>
            <p className="mt-1 text-ink-soft">
              <a
                href={credit.source}
                target="_blank"
                rel="noreferrer"
                className="text-clay underline underline-offset-4 hover:text-clay-dark"
              >
                “{credit.title}”
              </a>{' '}
              by {credit.author},{' '}
              {credit.licenseUrl ? (
                <a href={credit.licenseUrl} target="_blank" rel="noreferrer license" className="underline underline-offset-4">
                  {credit.license}
                </a>
              ) : (
                credit.license
              )}
              .
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
