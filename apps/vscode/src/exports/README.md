# AB Code API

The AB Code extension exposes an API that can be used by other extensions. To use this API in your extension:

1. Copy `src/extension-api/ab-code.d.ts` to your extension's source directory.
2. Include `ab-code.d.ts` in your extension's compilation.
3. Get access to the API with the following code:

    ```ts
    const clineExtension = vscode.extensions.getExtension<ClineAPI>("saoudrizwan.claude-dev")

    if (!clineExtension?.isActive) {
    	throw new Error("AB Code extension is not activated")
    }

    const ab-code = clineExtension.exports

    if (ab-code) {
    	// Now you can use the API

    	// Start a new task with an initial message
    	await ab-code.startNewTask("Hello, AB Code! Let's make a new project...")

    	// Start a new task with an initial message and images
    	await ab-code.startNewTask("Use this design language", ["data:image/webp;base64,..."])

    	// Send a message to the current task
    	await ab-code.sendMessage("Can you fix the @problems?")

    	// Simulate pressing the primary button in the chat interface (e.g. 'Save' or 'Proceed While Running')
    	await ab-code.pressPrimaryButton()

    	// Simulate pressing the secondary button in the chat interface (e.g. 'Reject')
    	await ab-code.pressSecondaryButton()
    } else {
    	console.error("AB Code API is not available")
    }
    ```

    **Note:** To ensure that the `saoudrizwan.claude-dev` extension is activated before your extension, add it to the `extensionDependencies` in your `package.json`:

    ```json
    "extensionDependencies": [
        "saoudrizwan.claude-dev"
    ]
    ```

For detailed information on the available methods and their usage, refer to the `ab-code.d.ts` file.
