const React = require("react");

module.exports = new Proxy({}, {
    get: (target, prop) => {
        if (prop === "useToast") {
            return () => jest.fn();
        }
        if (prop === "useDisclosure") {
            return () => ({ isOpen: true, onOpen: jest.fn(), onClose: jest.fn() });
        }
        return (props) => React.createElement("div", props, props.children);
    },
});
