module.exports = {
    presets: [
        "react-app"
    ],
    plugins: [],
    overrides: [
        {
            test: [
                "./node_modules/@chakra-ui",
            ],
            presets: [
                "@babel/preset-env",
                "@babel/preset-react"
            ]
        }
    ]
};
