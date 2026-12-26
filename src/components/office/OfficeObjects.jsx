"use client"
import { useOffice } from "./OfficeProvider"
import { MUSIC, roomObjects } from "./content"

// Keyboard and screen reader access to the objects in the room. Visible on focus.
const OfficeObjects = () => {
    const { engine, status, select, pets } = useOffice()

    return (
        <ul aria-label="Objects in the room" className="office-objects custom-bg project-card">
            {roomObjects.filter(({pet}) => !pet || pets[pet]).map(({id, label, isAction}) => (
                <li key={id}>
                    <button
                        type="button"
                        disabled={isAction && status !== "ready"}
                        data-music-toggle={id === MUSIC || undefined}
                        onClick={() => isAction ? engine.activate(id) : select(id)}
                    >
                        {label}
                    </button>
                </li>
            ))}
        </ul>
    )
}

export default OfficeObjects
