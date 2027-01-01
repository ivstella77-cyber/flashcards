// 커스텀 ESLint 규칙: 순수 로직에서 현재 시각(new Date(), Date.now()) 직접 호출 금지
export default {
  meta: {
    type: 'problem',
    docs: {
      description: '현재 시각(new Date(), Date.now())을 직접 호출하지 않고 인자로 전달받도록 강제합니다.',
    },
    schema: [],
    messages: {
      noNewDate: 'new Date()를 직접 호출하지 말고 today/date를 인자로 전달받으세요. (순수 함수 유지)',
      noDateNow: 'Date.now()를 직접 호출하지 말고 id나 현재 시각을 인자로 전달받으세요. (테스트 재현성 유지)',
    },
  },
  create(context) {
    return {
      // 인자 없는 new Date() 호출 감지
      NewExpression(node) {
        if (
          node.callee.type === 'Identifier' &&
          node.callee.name === 'Date' &&
          node.arguments.length === 0
        ) {
          context.report({ node, messageId: 'noNewDate' });
        }
      },
      // Date.now() 호출 감지
      CallExpression(node) {
        if (
          node.callee.type === 'MemberExpression' &&
          !node.callee.computed &&
          node.callee.object.type === 'Identifier' &&
          node.callee.object.name === 'Date' &&
          node.callee.property.type === 'Identifier' &&
          node.callee.property.name === 'now'
        ) {
          context.report({ node, messageId: 'noDateNow' });
        }
      },
    };
  },
};
