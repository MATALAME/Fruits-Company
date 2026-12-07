d3.csv("./all.csv")
    .then(rows => {
        const fruits = rows.map(row => ({
            name: row.name,
            sugar: Number(row["nutritions__sugar"]),
            carbohydrates: Number(row["nutritions__carbohydrates"])
        }));
        createScatterPlot(fruits);
    })
    .catch(error => {
        console.error("Unable to load fruit data for the scatter plot:", error);
        document.querySelector("#scatter").textContent = "The nutrition chart could not load. Please refresh to try again.";
    });

function createScatterPlot(fruits) {
    const container = document.querySelector("#scatter");
    const margin = { top: 24, right: 24, bottom: 58, left: 62 };
    const width = Math.min(1120, Math.max(320, container.clientWidth - 48));
    const height = 370;
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const maxSugar = d3.max(fruits, fruit => fruit.sugar);
    const maxCarbohydrates = d3.max(fruits, fruit => fruit.carbohydrates);
    const svg = d3.select(container)
        .append("svg")
        .attr("viewBox", `0 0 ${width} ${height}`)
        .attr("role", "img")
        .attr("aria-label", "Scatter plot comparing sugar and carbohydrate values in fruit");
    const plot = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const xScale = d3.scaleLinear()
        .domain([0, Math.ceil(maxSugar / 5) * 5])
        .range([0, plotWidth]);
    const yScale = d3.scaleLinear()
        .domain([0, Math.ceil(maxCarbohydrates / 5) * 5])
        .range([plotHeight, 0]);
    const radiusScale = d3.scaleSqrt()
        .domain([0, maxCarbohydrates])
        .range([6, 14]);
    const colorScale = d3.scaleThreshold()
        .domain([5, 10, 15])
        .range(["#fff0cf", "#e7bb67", "#e68c52", "#c65c49"]);
    const tooltip = d3.select("#tooltip");

    plot.append("g")
        .attr("class", "chart-grid")
        .call(d3.axisLeft(yScale).ticks(5).tickSize(-plotWidth).tickFormat(""));

    plot.append("g")
        .attr("class", "chart-axis")
        .attr("transform", `translate(0,${plotHeight})`)
        .call(d3.axisBottom(xScale).ticks(5));

    plot.append("g")
        .attr("class", "chart-axis")
        .call(d3.axisLeft(yScale).ticks(5));

    plot.append("text")
        .attr("class", "chart-label")
        .attr("x", plotWidth / 2)
        .attr("y", plotHeight + 44)
        .attr("text-anchor", "middle")
        .text("Sugar (g)");

    plot.append("text")
        .attr("class", "chart-label")
        .attr("transform", "rotate(-90)")
        .attr("x", -plotHeight / 2)
        .attr("y", -44)
        .attr("text-anchor", "middle")
        .text("Carbohydrates (g)");

    plot.selectAll(".fruit-point")
        .data(fruits)
        .join("circle")
        .attr("class", "fruit-point")
        .attr("cx", fruit => xScale(fruit.sugar))
        .attr("cy", fruit => yScale(fruit.carbohydrates))
        .attr("r", fruit => radiusScale(fruit.carbohydrates))
        .attr("fill", fruit => colorScale(fruit.carbohydrates))
        .attr("stroke", "#fffefa")
        .attr("stroke-width", 2)
        .on("mouseenter", (event, fruit) => {
            tooltip
                .style("visibility", "visible")
                .text(`${fruit.name} · ${fruit.sugar}g sugar · ${fruit.carbohydrates}g carbohydrates`);
        })
        .on("mousemove", event => {
            tooltip
                .style("top", `${event.pageY + 12}px`)
                .style("left", `${event.pageX + 12}px`);
        })
        .on("mouseleave", () => tooltip.style("visibility", "hidden"));

    const filters = {
        all: () => true,
        "low-sugar": fruit => fruit.sugar <= 10,
        "high-sugar": fruit => fruit.sugar > 10,
        "low-carb": fruit => fruit.carbohydrates <= 10,
        "high-carb": fruit => fruit.carbohydrates > 10
    };

    Object.entries(filters).forEach(([id, predicate]) => {
        document.getElementById(id).addEventListener("click", event => {
            plot.selectAll(".fruit-point")
                .transition()
                .duration(180)
                .attr("opacity", fruit => predicate(fruit) ? 1 : 0.08);

            Object.keys(filters).forEach(filterId => {
                document.getElementById(filterId).setAttribute("aria-pressed", String(filterId === id));
            });
        });
    });
}
