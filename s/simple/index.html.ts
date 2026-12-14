
import {template, html, dataSvgEmoji} from "@e280/scute"

export default template(import.meta.url, async orb => html`
	<!doctype html>
	<html>
		<head>
			<title>Simple bindings · Tact</title>
			<meta charset="utf-8"/>
			<meta name="viewport" content="width=device-width,initial-scale=1"/>
			<link rel="icon" href="${dataSvgEmoji("🎮")}"/>
			<script type="module" src="${orb.hashurl("main.bundle.min.js")}"></script>
			<style>
				${orb.inject("../demo/main.css")}
			</style>
		</head>
		<body>
			<header>
				<div>
					<h1>Simple bindings</h1>
					<a href="../">Standard bindings demo</a>
				</div>
			</header>

			<tact-deck></tact-deck>

			<footer>
				<p>binary data visualizer</p>
				<tact-visualizer></tact-visualizer>
			</footer>
		</body>
	</html>
`)
