"use client"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import clsx from "clsx"
import { Check, RotateCcw, Send } from "lucide-react"
import { demos } from "./demos"

const REPLY_DELAY = 700

// A reply arrives as its steps, one at a time, and then its text.
const toMessages = ({steps = [], text, sources}) => [
    ...steps.map((step) => ({from: "step", text: step})),
    {from: "bot", text, sources},
]

const Message = ({from, text, sources}) => {
    if (from === "step") {
        return (
            <li className="flex items-start gap-2 text-sm text-foreground/80">
                <Check className="w-4 h-4 mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                {text}
            </li>
        )
    }

    return (
        <li className={clsx(
            "max-w-[85%] w-fit px-4 py-2.5 rounded-2xl",
            from === "visitor" ? "self-end rounded-br-sm bg-accent text-black" : "rounded-bl-sm bg-foreground/10"
        )}>
            <span className="sr-only">{from === "visitor" ? "You: " : "Chatbot: "}</span>
            {text}
            {sources && (
                <ul aria-label="Sources" className="mt-3 space-y-3 text-sm">
                    {sources.map(({title, quote}) => (
                        <li key={title} className="pl-3 border-l-2 border-accent">
                            <span className="font-medium text-accent">{title}</span>
                            <q className="block text-foreground/80">{quote}</q>
                        </li>
                    ))}
                </ul>
            )}
        </li>
    )
}

const Composer = ({name, onSend}) => {
    const [text, setText] = useState("")

    const handleSubmit = (event) => {
        event.preventDefault()
        if (text.trim() && onSend(text.trim())) setText("")
    }

    return (
        <form onSubmit={handleSubmit} className="flex gap-2">
            <input
                type="text"
                aria-label={`Ask the ${name} a question`}
                placeholder="Type a question"
                maxLength={200}
                value={text}
                onChange={(event) => setText(event.target.value)}
                className="flex-1 min-w-0 min-h-11 px-3 rounded-lg border border-accent/30 bg-background/60 placeholder:text-foreground/60 focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <button type="submit" aria-label="Send" className="flex items-center justify-center w-11 h-11 shrink-0 rounded-lg bg-accent text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                <Send className="w-5 h-5" aria-hidden="true" />
            </button>
        </form>
    )
}

// A simulated chat. id picks the script in demos.js.
const ChatDemo = ({id, name}) => {
    const demo = demos[id]
    const [nodeId, setNodeId] = useState("start")
    const [messages, setMessages] = useState(() => toMessages(demo.nodes.start))
    const [queue, setQueue] = useState([])
    const logRef = useRef(null)
    const isReplying = queue.length > 0
    const { options = [] } = demo.nodes[nodeId]

    useEffect(() => {
        if (queue.length === 0) return
        const timer = setTimeout(() => {
            setMessages((shown) => [...shown, queue[0]])
            setQueue(queue.slice(1))
        }, REPLY_DELAY)
        return () => clearTimeout(timer)
    }, [queue])

    // Shows the newest message from its top. Only the chat scrolls, never the page.
    useLayoutEffect(() => {
        const log = logRef.current
        log.scrollTop = log.querySelector("ol").lastElementChild.offsetTop - 16
    }, [messages, isReplying])

    // Returns whether the message was sent.
    const send = (text, next = demo.answer(text)) => {
        if (isReplying) return false
        setMessages([...messages, {from: "visitor", text}])
        setQueue(toMessages(demo.nodes[next]))
        setNodeId(next)
        return true
    }

    // The buttons are about to change, so focus moves to the chat above them.
    const choose = ({label, to}) => {
        send(label, to)
        logRef.current.focus({preventScroll: true})
    }

    const restart = () => {
        setNodeId("start")
        setMessages(toMessages(demo.nodes.start))
        setQueue([])
    }

    return (
        <div role="group" aria-label={`${name} example`} className="custom-bg page-card flex flex-col h-[31rem] rounded-xl overflow-hidden">
            <div className="flex items-center justify-between gap-3 pl-4 pr-2 py-2 border-b border-accent/30">
                <p>
                    <span className="block font-medium">Thistle &amp; Ash Broom Repair</span>
                    <span className="block text-sm text-foreground/80">Simulation of a made-up shop</span>
                </p>
                <button type="button" onClick={restart} aria-label={`Restart the ${name} example`} title="Restart" className="flex items-center justify-center w-11 h-11 shrink-0 rounded-lg hover:text-accent transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
                    <RotateCcw className="w-5 h-5" aria-hidden="true" />
                </button>
            </div>

            <div
                ref={logRef}
                role="log"
                aria-label={`${name} conversation`}
                tabIndex={0}
                className="relative flex-1 min-h-0 overflow-y-auto p-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
            >
                <ol className="flex flex-col gap-3">
                    {messages.map((message, index) => <Message key={index} {...message} />)}
                </ol>
                {isReplying && <p aria-hidden="true" className="mt-3 text-sm text-foreground/80 motion-safe:animate-pulse">Replying...</p>}
            </div>

            <div className="p-4 pt-3 space-y-3 border-t border-accent/30">
                {/* The next choices stay hidden during a reply but keep their space. */}
                <div className={clsx("flex flex-wrap gap-2", isReplying && "invisible")}>
                    {options.map((option) => (
                        <button key={option.label} type="button" onClick={() => choose(option)} className="min-h-11 px-4 py-2 text-left text-sm rounded-2xl border border-accent text-accent bg-background/60 hover:bg-accent hover:text-black transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                            {option.label}
                        </button>
                    ))}
                    {options.length === 0 && <p className="flex items-center min-h-11 text-sm text-foreground/80">That&apos;s the end of this example. Restart it to try another path.</p>}
                </div>
                {demo.answer && <Composer name={name} onSend={send} />}
            </div>
        </div>
    )
}

export default ChatDemo
