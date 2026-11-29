# ブラウザで文章を直す方法

パソコンに専用ソフトを入れず、GitHubの画面から文章を変更する手順です。

**間違えて変更しても、元に戻せるので安心してください。** 公開前なら変更の提案を閉じ、公開後なら「Revert」で変更前の状態に戻せます。具体的な操作は、このページ下の「間違えて変更したときに元へ戻す」をご覧ください。迷ったときは、そこで操作を止めて相談してください。

## 公開される情報に注意

このサイトはGitHubの無料プランで公開するため、サイトの表示内容だけでなく、元になるファイルも誰でも見られる状態になります。文章や画像のほか、HTMLなどのファイルも公開されます。
パスワード、住所、個人の連絡先、公開前の情報など、知られてはいけない内容は書かないでください。一度保存した内容は、あとから消しても変更履歴に残ることがあります。

## 1. 直したい内容に合わせてファイルを開く

下のリンクを押すと、GitHub上のファイル一覧または該当ファイルが開きます。

- [活動記録の記事一覧（タイトル・日付・本文ファイル名）](https://github.com/kawasemitweet/kawasemitweet.github.io/blob/main/data/posts.json)
- [活動記録の記事本文](https://github.com/kawasemitweet/kawasemitweet.github.io/tree/main/content/articles)
- [固定ページの本文（グッズショップ・リンク・詳細など）](https://github.com/kawasemitweet/kawasemitweet.github.io/tree/main/content/pages)
- [トップページの紹介文](https://github.com/kawasemitweet/kawasemitweet.github.io/blob/main/templates/home.html)

固定ページは、本文の一覧からページ名に合うファイルを開きます。記事は、まず「活動記録の記事一覧」を開いて`Ctrl+F`で記事タイトルを探し、その記事の`contentFile`に書かれた名前を「活動記録の記事本文」の一覧から開きます。本文ファイル名は日付で始まります。

## 2. 文章を書き換える

1. 開いた画面の右上にある鉛筆のマーク（「Edit this file」）を押します。
2. 編集画面で`Ctrl+F`を押し、直したい文章を探します。
3. HTML本文ファイルで、文章の部分だけを書き換えます。例えば、`<p>変更前の案内</p>`の「変更前の案内」だけを直し、前後の`<p>`と`</p>`は残します。
4. 文章を画面上で改行したい場所には`<br>`を入れます。画面上の改行をなくしたい場合は、その場所にある`<br>`を削除します。ファイル上でEnterを押して行を分けても、画面上の改行にはなりません。
5. 編集が終わったら画面上の「Commit changes...」（変更を保存）を押します。画面が日本語表示の場合は、同じ意味のボタンを押してください。

## 3. 変更を確認して公開する

1. 「Commit message」欄に変更の説明を入力します。例: `活動記録の文章を修正`
2. 「Propose changes」（変更を提案）を押します。日本語表示の場合も同じ意味の選択肢を選んでください。
3. 次の画面で変更内容を確認し、「Create pull request」を押します。
4. 変更を公開してよければ「Merge pull request」（変更を取り込む）、続けて「Confirm merge」（確認）を押します。
5. GitHubが自動でサイトを更新します。数分待ってから[公開サイト](https://kawasemitweet.github.io/)を開き直してください。

「Create pull request」で開く画面は、変更を公開する前に内容を確認する場所です。編集した文章が合っているか確認してから、手順4へ進みます。

## Pull Requestを作った後に少し修正する

新しいPull Requestを作り直す必要はありません。作成済みのPull Requestに、追加の修正を保存します。

1. 作成したPull Requestを開き、「Files changed」を押します。
2. 直したいファイルを見つけ、ファイル名の近くにあるメニューから「Edit file」（ファイルを編集）を選びます。
3. 文章を直し、「Commit changes...」を押します。
4. 保存先を選ぶ画面が出たら、「Commit directly to the [ブランチ名] branch」（このPull Requestの変更用ブランチに保存）を選びます。
5. 変更を保存すると、同じPull Requestに修正が追加されます。内容を確認し、問題がなければ通常どおり取り込みます。

GitHub公式の[Pull Requestに変更を追加する手順](https://docs.github.com/en/pull-requests/how-tos/create-pull-requests/creating-a-pull-request#making-changes-to-files-in-your-pull-request)も参照できます。

## 間違えないために

- 文章以外の記号やタグ、特に`<p>`、`</p>`や画像・リンクのタグは、必要がない限り消したり書き換えたりしないでください。表示が崩れる原因になります。`<br>`は画面上の改行を追加・削除するために使えます。
- 画像やリンクの追加・変更、メニューや見た目の変更は、文章の書き換えより複雑です。変更したい内容をまとめて相談してください。
- 公開に失敗した場合は、同じ場所を続けて編集せず、画面に出たエラーを控えて相談してください。

GitHub画面の操作については[GitHub公式の編集ガイド](https://docs.github.com/en/repositories/working-with-files/managing-files/editing-files)も参照できます。

## 間違えて変更したときに元へ戻す

### まだ公開していない場合

変更の確認画面（プルリクエスト）を開き、画面下の「Close pull request」を押します。確認画面を閉じるだけなので、公開サイトには反映されません。

### すでに公開した場合

1. [サイトのGitHubページ](https://github.com/kawasemitweet/kawasemitweet.github.io)を開き、上部の「Pull requests」を押します。
2. 「Closed」を選び、戻したい変更のタイトルを押します。
3. 画面下の「Revert」を押します。戻すための変更確認画面が作られます。
4. その画面で「Create pull request」を押し、内容を確認してから「Merge pull request」「Confirm merge」を押します。
5. 数分後、公開サイトを開き直します。

「Revert」が見つからない場合や、押した後にエラーが出た場合は、そこで止めてサイト管理者に相談してください。[GitHub公式の取り消し手順](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/reverting-a-pull-request)も参照できます。

## AIに相談する

無料利用には月ごとの上限がありますが、GitHub上のチャットでAIに質問ができます。

この手順書だけでは分からないときは、ファイルを開いた画面の右上にあるCopilotアイコンを押します。見つからない場合は[Copilotのページ](https://github.com/copilot)を開き、チャット欄に質問を入力します。例えば、次のように聞けます。

> 編集手順の「変更を確認して公開する」を進めていますが、「Create pull request」が見つかりません。今の画面で次にどこを押せばよいか、ボタン名を使って説明してください。ファイルやサイトは変更せず、操作方法だけ教えてください。

Copilotに相談するのは操作方法が分からないときだけで構いません。Copilotの返事を読んで操作するのは本人です。変更を公開する前に、確認画面で内容を読み直してください。[GitHub Copilot公式の使い方](https://docs.github.com/en/copilot/how-tos/copilot-on-github/chat-with-copilot/chat-in-github)も参照できます。
