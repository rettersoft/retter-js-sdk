import { defineConfig } from 'vite-plus'

export default defineConfig({
    // Matches the existing code style to keep the first format pass small.
    fmt: {
        tabWidth: 4,
        semi: false,
        singleQuote: true,
        printWidth: 160,
        arrowParens: 'avoid',
        ignorePatterns: ['dist/**', 'bundle/**', 'claudedocs/**', 'docs/**', 'bun.lock'],
    },
    lint: {
        ignorePatterns: ['dist/**', 'bundle/**'],
        plugins: ['unicorn'],
        rules: {
            'unicorn/filename-case': ['error', { case: 'kebabCase' }],
        },
    },
})
