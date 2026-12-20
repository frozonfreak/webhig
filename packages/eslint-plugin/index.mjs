function hasPossibleName(element) {
  return element.openingElement.attributes.some(
    (attribute) =>
      attribute.type === 'JSXSpreadAttribute' ||
      (['aria-label', 'aria-labelledby', 'title', 'dangerouslySetInnerHTML'].includes(
        attribute.name?.name,
      ) &&
        attribute.value &&
        (attribute.value.type !== 'Literal' || Boolean(attribute.value.value.trim()))),
  );
}

const noUnlabeledIconButtons = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      missing: 'HIG-A11Y-004: Give this icon-only button an accessible name.',
    },
  },
  create(context) {
    return {
      JSXElement(node) {
        const name = node.openingElement.name;
        if (name.type !== 'JSXIdentifier' || name.name !== 'button' || hasPossibleName(node))
          return;
        const children = node.children.filter(
          (child) => child.type !== 'JSXText' || child.value.trim(),
        );
        if (children.length !== 1) return;
        const [icon] = children;
        if (icon.type !== 'JSXElement' || icon.openingElement.name.name !== 'svg') return;
        if (hasPossibleName(icon)) return;
        if (
          icon.children.some(
            (child) =>
              child.type === 'JSXExpressionContainer' ||
              ['title', 'text', 'foreignObject'].includes(child.openingElement?.name?.name),
          )
        )
          return;
        context.report({ node: node.openingElement, messageId: 'missing' });
      },
    };
  },
};

export default { rules: { 'no-unlabeled-icon-buttons': noUnlabeledIconButtons } };
