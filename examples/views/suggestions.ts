import type { CompletionItem } from '@packages'
import * as monaco from 'monaco-editor'

export const suggestions: CompletionItem[] = [
  {
    label: 'myText',
    kind: monaco.languages.CompletionItemKind.Text,
    detail: 'My custom text',
    documentation: 'This is my custom text',
    insertText: 'myText',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    color: '6c2020'
  },
  {
    label: 'myMethod',
    kind: monaco.languages.CompletionItemKind.Method,
    detail: 'My custom method',
    documentation: 'This is my custom method',
    insertText: 'myMethod()',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    color: '6c2020'
  },
  {
    label: 'myFunction',
    kind: monaco.languages.CompletionItemKind.Function,
    detail: 'My custom function',
    documentation: 'This is my custom function',
    insertText: 'myFunction()',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    color: '6c2020'
  },
  {
    label: 'myVariable',
    kind: monaco.languages.CompletionItemKind.Variable,
    detail: 'My custom variable',
    documentation: 'This is my custom variable',
    insertText: 'myVariable',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    color: '6c2020'
  },
  {
    label: 'myClass',
    kind: monaco.languages.CompletionItemKind.Class,
    detail: 'My custom class',
    documentation: 'This is my custom class',
    insertText: 'myClass',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    color: '6c2020'
  },
  {
    label: 'myInterface',
    kind: monaco.languages.CompletionItemKind.Interface,
    detail: 'My custom interface',
    documentation: 'This is my custom interface',
    insertText: 'myInterface',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    color: '6c2020'
  },
  {
    label: 'myProperty',
    kind: monaco.languages.CompletionItemKind.Property,
    detail: 'My custom property',
    documentation: 'This is my custom property',
    insertText: 'myProperty',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    color: '6c2020'
  },
  {
    label: 'myConstant',
    kind: monaco.languages.CompletionItemKind.Constant,
    detail: 'My custom constant',
    documentation: 'This is my custom constant',
    insertText: 'MY_CONSTANT',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    color: '6c2020'
  },
  {
    label: 'if',
    kind: monaco.languages.CompletionItemKind.Snippet,
    detail: 'If block snippet',
    documentation: 'Insert an if block',
    insertText: 'if (${1:condition}) {\n\t$0\n}',
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet
  }
]

export const highlightItem = [
  {
    label: 'aa',
    color: '#e30404'
  },
  {
    label: 'bb',
    color: 'c3e304'
  },
  {
    label: 'cc',
    color: '04e38d'
  }
]

export const hoverProvider = [
  {
    label: 'abc',
    detail: 'this is abc',
    documentation: 'hello, this is abc'
  },
  {
    label: 'thales',
    detail: 'this is thales',
    documentation: 'hello, this is thales',
    contents: [
      { value: '<h1>Word:</h1><div>thales</div>', isTrusted: true, supportHtml: true },
      { value: '<div>Role:</div><div>nova-plus maintainer</div>', isTrusted: true, supportHtml: true }
    ]
  }
]
