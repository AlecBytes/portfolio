import BackdropStill from "./BackdropStill"
import LiveBackdrop from "./LiveBackdrop"
import { tall, wide } from "./graph"

const Backdrop = ({isFull = false}) => (
    <LiveBackdrop isFull={isFull}>
        <BackdropStill graph={wide} className="home-backdrop-wide" />
        <BackdropStill graph={tall} className="home-backdrop-tall" />
    </LiveBackdrop>
)

export default Backdrop
