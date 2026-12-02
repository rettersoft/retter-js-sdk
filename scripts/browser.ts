// Entry for the unpkg <script> bundle: Bun's IIFE output has no globalName option, so expose `Retter` here.
import Retter from '../src'
;(globalThis as any).Retter = Retter
