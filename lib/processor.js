const USER_ID = "vishal_29122005";
const EMAIL_ID = "vt9655@srmist.edu.in";
const COLLEGE_ROLL_NUMBER = "RA2311026020011";

const VALID_EDGE = /^[A-Z]->[A-Z]$/;

function parseData(rawData) {
	const invalidEntries = [];
	const duplicateEdges = [];
	const duplicateEdgeSet = new Set();
	const seenEdges = new Set();
	const validEdges = [];

	for (const entry of rawData) {
		const normalized = typeof entry === "string" ? entry.trim() : String(entry).trim();

		if (!VALID_EDGE.test(normalized)) {
			invalidEntries.push(normalized);
			continue;
		}

		const [parent, child] = normalized.split("->");

		if (parent === child) {
			invalidEntries.push(normalized);
			continue;
		}

		if (seenEdges.has(normalized)) {
			if (!duplicateEdgeSet.has(normalized)) {
				duplicateEdgeSet.add(normalized);
				duplicateEdges.push(normalized);
			}
			continue;
		}

		seenEdges.add(normalized);
		validEdges.push({ parent, child });
	}

	return { validEdges, invalidEntries, duplicateEdges };
}

function buildHierarchies(validEdges) {
	const parentMap = {};
	const childrenMap = {};
	const allNodes = new Set();

	for (const { parent, child } of validEdges) {
		allNodes.add(parent);
		allNodes.add(child);

		if (!childrenMap[parent]) {
			childrenMap[parent] = [];
		}

		if (parentMap[child] !== undefined) {
			continue;
		}

		parentMap[child] = parent;
		childrenMap[parent].push(child);
	}

	function findGroup(node, visited = new Set()) {
		if (visited.has(node)) {
			return visited;
		}

		visited.add(node);

		for (const child of childrenMap[node] || []) {
			findGroup(child, visited);
		}

		if (parentMap[node] !== undefined) {
			findGroup(parentMap[node], visited);
		}

		return visited;
	}

	const assigned = new Set();
	const groups = [];

	for (const node of allNodes) {
		if (assigned.has(node)) {
			continue;
		}

		const group = findGroup(node);
		group.forEach((n) => assigned.add(n));
		groups.push([...group].sort());
	}

	const hierarchies = [];

	for (const group of groups) {
		const groupSet = new Set(group);
		const roots = group.filter((n) => parentMap[n] === undefined || !groupSet.has(parentMap[n]));

		function hasCycle(startNodes) {
			const visited = new Set();
			const stack = new Set();

			function dfs(node) {
				if (stack.has(node)) {
					return true;
				}

				if (visited.has(node)) {
					return false;
				}

				visited.add(node);
				stack.add(node);

				for (const child of childrenMap[node] || []) {
					if (groupSet.has(child) && dfs(child)) {
						return true;
					}
				}

				stack.delete(node);
				return false;
			}

			for (const n of startNodes) {
				if (dfs(n)) {
					return true;
				}
			}

			return false;
		}

		let root;
		let cyclic = false;

		if (roots.length === 0) {
			root = group[0];
			cyclic = true;
		} else {
			root = roots[0];
			cyclic = hasCycle([root]);
		}

		if (cyclic) {
			hierarchies.push({ root, tree: {}, has_cycle: true });
			continue;
		}

		function buildTree(node) {
			const obj = {};

			for (const child of childrenMap[node] || []) {
				if (groupSet.has(child)) {
					obj[child] = buildTree(child);
				}
			}

			return obj;
		}

		function calcDepth(node) {
			const children = (childrenMap[node] || []).filter((c) => groupSet.has(c));
			if (children.length === 0) {
				return 1;
			}
			return 1 + Math.max(...children.map(calcDepth));
		}

		const tree = { [root]: buildTree(root) };
		const depth = calcDepth(root);

		hierarchies.push({ root, tree, depth });
	}

	return hierarchies;
}

function buildSummary(hierarchies) {
	const nonCyclic = hierarchies.filter((h) => !h.has_cycle);
	const total_trees = nonCyclic.length;
	const total_cycles = hierarchies.filter((h) => h.has_cycle).length;

	let largest_tree_root = "";
	let maxDepth = -1;

	for (const h of nonCyclic) {
		if (h.depth > maxDepth || (h.depth === maxDepth && h.root < largest_tree_root)) {
			maxDepth = h.depth;
			largest_tree_root = h.root;
		}
	}

	return { total_trees, total_cycles, largest_tree_root };
}

function processGraphData(data) {
	const { validEdges, invalidEntries, duplicateEdges } = parseData(data);
	const hierarchies = buildHierarchies(validEdges);
	const summary = buildSummary(hierarchies);

	return {
		user_id: USER_ID,
		email_id: EMAIL_ID,
		college_roll_number: COLLEGE_ROLL_NUMBER,
		hierarchies,
		invalid_entries: invalidEntries,
		duplicate_edges: duplicateEdges,
		summary,
	};
}

module.exports = {
	processGraphData,
};
