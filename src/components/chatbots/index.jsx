import ChatDemo from "./ChatDemo"
import JumpLink from "./JumpLink"
import PurchasePreview from "./PurchasePreview"
import RequestForm from "./RequestForm"
import RequestProvider from "./RequestProvider"
import { chatbots, plannedContents, products } from "./content"

const headingClass = "on-graph w-fit font-semibold text-2xl md:text-3xl text-accent"
const linkClass = "text-accent underline underline-offset-4 hover:no-underline"
const listClass = "list-disc pl-5 space-y-1 marker:text-accent"

const ChatbotGuide = () => (
    <RequestProvider>
        <div className="home-container isolate pt-6 pb-16 space-y-20 md:space-y-28">
            <section aria-labelledby="situations" className="space-y-6">
                <h2 id="situations" className={headingClass}>Which one fits?</h2>
                <dl className="graph-copy max-w-3xl">
                    {chatbots.map(({id, name, situation}) => (
                        <div key={id} className="grid sm:grid-cols-[1fr_auto] sm:items-center gap-x-8 py-2 border-b border-foreground/15">
                            <dt>{situation}</dt>
                            <dd><JumpLink to={id} className={`${linkClass} inline-flex items-center min-h-11`}>{name}</JumpLink></dd>
                        </div>
                    ))}
                </dl>
            </section>

            {chatbots.map(({id, name, description, bestFor, avoid, costs}) => (
                <section key={id} id={id} tabIndex={-1} aria-labelledby={`${id}-title`} className="scroll-mt-20 grid lg:grid-cols-2 gap-8 lg:gap-12 lg:items-center focus:outline-none">
                    <div className="graph-copy min-w-0 max-w-prose space-y-5">
                        <h2 id={`${id}-title`} className="font-semibold text-2xl md:text-3xl text-accent">{name}</h2>
                        <p className="text-foreground/90 md:text-lg">{description}</p>
                        <dl className="space-y-4">
                            <div>
                                <dt className="font-semibold">Best for</dt>
                                <dd><ul className={listClass}>{bestFor.map((use) => <li key={use}>{use}</li>)}</ul></dd>
                            </div>
                            <div>
                                <dt className="font-semibold">Choose another if</dt>
                                <dd>{avoid}</dd>
                            </div>
                            <div>
                                <dt className="font-semibold">Running costs</dt>
                                <dd>{costs}</dd>
                            </div>
                        </dl>
                    </div>
                    <div className="min-w-0"><ChatDemo id={id} name={name} /></div>
                </section>
            ))}

            <section aria-labelledby="ready-made" className="space-y-6">
                <h2 id="ready-made" className={headingClass}>Ready-made chatbots</h2>
                <p className="graph-copy max-w-prose text-foreground/90 md:text-lg">
                    The guided and FAQ chatbots don&apos;t need an AI service, so you&apos;ll be able to buy one, download it and set it up yourself. Both are in development.
                </p>
                <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
                    {products.map((product) => (
                        <article key={product.id} className="custom-bg page-card flex flex-col items-start gap-4 rounded-xl p-6 sm:p-8">
                            <header>
                                <h3 className="font-semibold text-xl md:text-2xl">{product.name}</h3>
                                <p className="text-foreground/80">In development</p>
                            </header>
                            <p><span className="text-3xl font-semibold">{product.price}</span> <span className="text-foreground/80">one-time, draft price</span></p>
                            <p>{product.description}</p>
                            <PurchasePreview product={product} />
                        </article>
                    ))}
                </div>
                <div className="graph-copy max-w-prose space-y-3">
                    <h3 className="font-semibold">Planned for each download</h3>
                    <ul className={listClass}>{plannedContents.map((item) => <li key={item}>{item}</li>)}</ul>
                    <p>
                        Knowledge and agent chatbots have to be connected to your documents or systems, so they start with{" "}
                        <JumpLink to="request" request={{help: "Customization"}} className={linkClass}>a request</JumpLink>.
                    </p>
                </div>
            </section>

            <section id="request" tabIndex={-1} aria-labelledby="request-title" className="scroll-mt-20 grid lg:grid-cols-2 gap-8 lg:gap-12 focus:outline-none">
                <div className="graph-copy min-w-0 max-w-prose space-y-5">
                    <h2 id="request-title" className="font-semibold text-2xl md:text-3xl text-accent">Request custom work or setup help</h2>
                    <p className="text-foreground/90 md:text-lg">Tell me what you have in mind, and I&apos;ll reply by email.</p>
                    <dl className="space-y-4">
                        <div>
                            <dt className="font-semibold">Customization</dt>
                            <dd>I change a chatbot to suit your business, such as its answers, its look or the systems it connects to.</dd>
                        </div>
                        <div>
                            <dt className="font-semibold">Implementation</dt>
                            <dd>I add a chatbot to your site and check that it works there.</dd>
                        </div>
                    </dl>
                </div>
                <div className="custom-bg page-card min-w-0 rounded-xl p-6 sm:p-8"><RequestForm /></div>
            </section>
        </div>
    </RequestProvider>
)

export default ChatbotGuide
