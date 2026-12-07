// The original tests expect create() and update() to render at once, as React 16 did.
import renderer, { act } from 'react-test-renderer';

global.IS_REACT_ACT_ENVIRONMENT = true;

export default {
  create(element) {
    let tree;
    act(() => {
      tree = renderer.create(element);
    });
    return {
      get root() {
        return tree.root;
      },
      update: (next) => act(() => tree.update(next)),
      unmount: () => act(() => tree.unmount()),
    };
  },
};
