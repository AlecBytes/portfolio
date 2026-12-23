"use client"
import { Component } from "react"

// Keeps a failed 3D model, environment map or script from taking the page down with it.
class ModelBoundary extends Component {
    state = { hasError: false }

    static getDerivedStateFromError() {
        return { hasError: true }
    }

    componentDidCatch() {
        this.props.onError?.()
    }

    render() {
        return this.state.hasError ? null : this.props.children
    }
}

export default ModelBoundary
