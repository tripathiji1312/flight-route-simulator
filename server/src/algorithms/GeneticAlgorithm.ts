import {
  OptimizationContext,
  OptimizationResult,
  GeneticResult,
  GeneticIndividual,
  RouteNode,
  RouteConnection,
  Coordinate,
  Waypoint,
  WeatherCondition,
} from '../types/optimization';

import { CalculationUtils } from '../utils/calculations';

// Align the interface with your imported shared type, but expand if needed here
interface OptimizedRoute extends OptimizationResult {
  id: string;
  waypoints: Waypoint[];
  totalDistance: number;
  totalDuration: number;
  totalFuelConsumption: number;
  totalCost: number;
  safetyScore: number;
  fuelEfficiency: number; // required
  timeEfficiency: number; // required
  costEfficiency: number; // required
  weatherConditions?: WeatherCondition[];
  restrictions?: string[];
  airTrafficImpact?: number;
  confidence?: number;
  createdAt?: string;
}

export class GeneticAlgorithm {
  private context: OptimizationContext;
  private population: GeneticIndividual[] = [];
  private config: {
    populationSize: number;
    generations: number;
    mutationRate: number;
    crossoverRate: number;
    eliteSize: number;
    [key: string]: any;
  };
  private graph: Map<string, RouteConnection[]> = new Map();

  constructor(context: OptimizationContext, config: Partial<typeof this.config> = {}) {
    this.context = context;
    this.config = {
      populationSize: config.populationSize ?? 50,
      generations: config.generations ?? 100,
      mutationRate: config.mutationRate ?? 0.1,
      crossoverRate: config.crossoverRate ?? 0.8,
      eliteSize: config.eliteSize ?? 5,
      ...config,
    };
    this.buildGraph();
  }

  private buildGraph(): void {
    this.context.waypoints.forEach((wp) => {
      const connections: RouteConnection[] = [];
      this.context.waypoints.forEach((target) => {
        if (wp.id !== target.id) {
          const connection = this.createConnection(wp, target);
          if (connection) connections.push(connection);
        }
      });
      this.graph.set(wp.id, connections);
    });
  }

  private createConnection(from: RouteNode, to: RouteNode): RouteConnection | null {
    const distance = CalculationUtils.calculateGreatCircleDistance(from.coordinate, to.coordinate);

    if (this.context.constraints.maxDistance && distance > this.context.constraints.maxDistance) return null;

    if (
      this.context.constraints.avoidRestrictedAreas &&
      this.context.restrictedAreas &&
      this.passesThroughRestrictedAreas(from.coordinate, to.coordinate)
    ) return null;

    const weatherImpact = this.calculateWeatherImpact(from, to);
    const airTrafficImpact = this.calculateAirTrafficImpact(from, to);
    const time = CalculationUtils.calculateFlightDuration(distance, this.context.aircraft.cruiseSpeed, weatherImpact);
    const fuelConsumption = CalculationUtils.calculateFuelConsumption(
      distance,
      this.context.aircraft.fuelConsumption,
      weatherImpact,
      from.coordinate.altitude ?? 10000
    );
    const cost = CalculationUtils.calculateFlightCost(distance, fuelConsumption, time, this.context.aircraft);
    const safetyScore = this.calculateSafetyScore(from, to);

    return {
      from: from.id,
      to: to.id,
      distance,
      time,
      fuelConsumption,
      cost,
      weatherImpact,
      airTrafficImpact,
      safetyScore,
    };
  }

  private passesThroughRestrictedAreas(from: Coordinate, to: Coordinate): boolean {
    if (!this.context.restrictedAreas) return false;
    const checkpoints = 5;
    for (let i = 1; i < checkpoints; i++) {
      const t = i / checkpoints;
      const lat = from.latitude + (to.latitude - from.latitude) * t;
      const lon = from.longitude + (to.longitude - from.longitude) * t;
      if (CalculationUtils.isInRestrictedArea({ latitude: lat, longitude: lon }, this.context.restrictedAreas)) {
        return true;
      }
    }
    return false;
  }

  private calculateWeatherImpact(from: RouteNode, to: RouteNode): number {
    const fromImpact = from.weather ? CalculationUtils.calculateWeatherImpact(from.weather) : 1.0;
    const toImpact = to.weather ? CalculationUtils.calculateWeatherImpact(to.weather) : 1.0;
    return (fromImpact + toImpact) / 2;
  }

  private calculateAirTrafficImpact(from: RouteNode, to: RouteNode): number {
    const fromDensity = from.airTrafficDensity ?? 0;
    const toDensity = to.airTrafficDensity ?? 0;
    const avgDensity = (fromDensity + toDensity) / 2;
    return CalculationUtils.calculateAirTrafficImpact(avgDensity);
  }

  private calculateSafetyScore(from: RouteNode, to: RouteNode): number {
    const fromSafety = from.weather
      ? CalculationUtils.calculateSafetyScore(from.weather, from.airTrafficDensity ?? 0, from.restricted ?? false)
      : 1.0;
    const toSafety = to.weather
      ? CalculationUtils.calculateSafetyScore(to.weather, to.airTrafficDensity ?? 0, to.restricted ?? false)
      : 1.0;
    return (fromSafety + toSafety) / 2;
  }

  async execute(): Promise<GeneticResult> {
    const startTime = Date.now();

    const originNode = this.findClosestNode(this.context.origin);
    const destinationNode = this.findClosestNode(this.context.destination);

    if (!originNode || !originNode.id) throw new Error('Origin node or id is invalid');
    if (!destinationNode || !destinationNode.id) throw new Error('Destination node or id is invalid');

    this.initializePopulation(originNode.id, destinationNode.id);

    const generationHistory: { generation: number; bestFitness: number; averageFitness: number }[] = [];

    for (let generation = 0; generation < this.config.generations; generation++) {
      this.calculateFitness();
      this.population.sort((a, b) => b.fitness - a.fitness);

      const bestIndividual = this.population[0];
      if (!bestIndividual) throw new Error('No individuals in population');

      const bestFitness = bestIndividual.fitness;
      const averageFitness =
        this.population.length > 0
          ? this.population.reduce((sum, ind) => sum + ind.fitness, 0) / this.population.length
          : 0;

      generationHistory.push({ generation, bestFitness, averageFitness });

      if (generation > 10 && this.checkConvergence(generationHistory)) {
        break;
      }

      const newPopulation: GeneticIndividual[] = [];

      for (let i = 0; i < this.config.eliteSize && i < this.population.length; i++) {
        newPopulation.push(this.population[i]);
      }

      while (newPopulation.length < this.config.populationSize) {
        const parent1 = this.selectParent();
        const parent2 = this.selectParent();

        let child: GeneticIndividual;
        if (Math.random() < this.config.crossoverRate) {
          child = this.crossover(parent1, parent2);
        } else {
          child = {
            ...parent1,
            route: [...parent1.route],
            fitness: 0,
            scores: { time: 0, fuel: 0, cost: 0, safety: 0 },
          };
        }

        if (Math.random() < this.config.mutationRate) {
          this.mutate(child);
        }

        newPopulation.push(child);
      }

      this.population = newPopulation;
    }

    this.calculateFitness();
    this.population.sort((a, b) => b.fitness - a.fitness);

    const bestIndividual = this.population[0];
    if (!bestIndividual) throw new Error('Best individual not found');

    const route = await this.createRoute(bestIndividual.route);

    const processingTime = Date.now() - startTime;

    return {
      algorithm: 'genetic',
      route,
      scores: {
        time: 1 / (route.totalDuration || 1),
        fuel: 1 / (route.totalFuelConsumption || 1),
        cost: 1 / (route.totalCost || 1),
        safety: route.safetyScore ?? 1,
        overall: bestIndividual.fitness,
      },
      metadata: {
        processingTime,
        iterations: this.config.generations,
        convergence: this.checkConvergence(generationHistory),
        confidence: this.calculateConfidence(route, generationHistory),
      },
      population: this.population,
      generationHistory,
    };
  }

  private initializePopulation(originId: string, destinationId: string): void {
    this.population = [];
    for (let i = 0; i < this.config.populationSize; i++) {
      const route = this.generateRandomRoute(originId, destinationId);
      this.population.push({
        route,
        fitness: 0,
        scores: { time: 0, fuel: 0, cost: 0, safety: 0 },
      });
    }
  }

  private generateRandomRoute(originId: string, destinationId: string): string[] {
    const route: string[] = [originId];
    const visited = new Set<string>([originId]);
    let current = originId;
    let attempts = 0;
    const maxAttempts = 100;

    while (current !== destinationId && attempts < maxAttempts) {
      attempts++;
      const connections = this.graph.get(current) ?? [];
      const validConnections = connections.filter((conn) => !visited.has(conn.to));

      if (validConnections.length === 0) {
        const directConnection = connections.find((conn) => conn.to === destinationId);
        if (directConnection) {
          route.push(destinationId);
          break;
        }
        // Reset and retry route generation
        route.length = 1;
        visited.clear();
        visited.add(originId);
        current = originId;
        continue;
      }

      const next = validConnections[Math.floor(Math.random() * validConnections.length)];
      if (!next || !next.to) break;

      route.push(next.to);
      visited.add(next.to);
      current = next.to;
    }

    if (route[route.length - 1] !== destinationId) {
      route.push(destinationId);
    }

    return route;
  }

  private calculateFitness(): void {
    this.population.forEach((ind) => {
      const scores = this.evaluateRoute(ind.route);
      ind.scores = scores;
      ind.fitness = this.calculateFitnessScore(scores);
    });
  }

  private evaluateRoute(route: string[]): { time: number; fuel: number; cost: number; safety: number } {
    let totalDuration = 0;
    let totalFuelConsumption = 0;
    let totalCost = 0;
    let totalSafety = 0;
    let connectionCount = 0;

    for (let i = 1; i < route.length; i++) {
      const fromId = route[i - 1];
      const toId = route[i];
      const connections = this.graph.get(fromId) ?? [];
      const conn = connections.find((c) => c.to === toId);
      if (!conn) continue;
      totalDuration += conn.time;
      totalFuelConsumption += conn.fuelConsumption;
      totalCost += conn.cost;
      totalSafety += conn.safetyScore;
      connectionCount++;
    }

    if (connectionCount === 0) return { time: 0, fuel: 0, cost: 0, safety: 0 };

    return {
      time: 1 / totalDuration,
      fuel: 1 / totalFuelConsumption,
      cost: 1 / totalCost,
      safety: totalSafety / connectionCount,
    };
  }

  private calculateFitnessScore(scores: { time: number; fuel: number; cost: number; safety: number }): number {
    const weights = this.context.preferences.algorithmWeights ?? {
      time: 0.25,
      fuel: 0.25,
      cost: 0.25,
      safety: 0.25,
    };
    return CalculationUtils.calculateWeightedScore(scores, weights);
  }

  private selectParent(): GeneticIndividual {
    if (this.population.length === 0) throw new Error('Population is empty');

    const tournamentSize = 3;
    let best: GeneticIndividual | null = null;
    for (let i = 0; i < tournamentSize; i++) {
      const candidate = this.population[Math.floor(Math.random() * this.population.length)];
      if (!best || candidate.fitness > best.fitness) {
        best = candidate;
      }
    }
    if (!best) throw new Error('Failed to select a parent');
    return best;
  }

  private crossover(parent1: GeneticIndividual, parent2: GeneticIndividual): GeneticIndividual {
    const route1 = parent1.route;
    const route2 = parent2.route;
    const commonNodes = route1.filter((node) => route2.includes(node));

    if (commonNodes.length < 2) {
      return {
        ...parent1,
        route: [...parent1.route],
        fitness: 0,
        scores: { time: 0, fuel: 0, cost: 0, safety: 0 },
      };
    }

    const crossoverPoint = commonNodes[Math.floor(Math.random() * commonNodes.length)];
    const childRoute: string[] = [];
    const visited = new Set<string>();

    for (const node of route1) {
      childRoute.push(node);
      visited.add(node);
      if (node === crossoverPoint) break;
    }
    for (const node of route2) {
      if (!visited.has(node)) {
        childRoute.push(node);
        visited.add(node);
      }
    }

    return {
      route: childRoute,
      fitness: 0,
      scores: { time: 0, fuel: 0, cost: 0, safety: 0 },
    };
  }

  private mutate(individual: GeneticIndividual): void {
    const route = individual.route;
    if (route.length < 3) return;

    const mutationType = Math.random();

    if (mutationType < 0.3) {
      // Swap mutation
      const i = Math.floor(Math.random() * (route.length - 2)) + 1;
      const j = Math.floor(Math.random() * (route.length - 2)) + 1;
      [route[i], route[j]] = [route[j], route[i]];
    } else if (mutationType < 0.6) {
      // Insert mutation
      const insertIndex = Math.floor(Math.random() * (route.length - 1)) + 1;
      const availableNodes = this.context.waypoints
        .map((w) => w.id)
        .filter((id) => !route.includes(id));
      if (availableNodes.length > 0) {
        const randomNode = availableNodes[Math.floor(Math.random() * availableNodes.length)];
        route.splice(insertIndex, 0, randomNode);
      }
    } else {
      // Delete mutation (keep origin & destination)
      if (route.length > 3) {
        const deleteIndex = Math.floor(Math.random() * (route.length - 2)) + 1;
        route.splice(deleteIndex, 1);
      }
    }
  }

  private checkConvergence(history: Array<{ generation: number; bestFitness: number; averageFitness: number }>): boolean {
    if (history.length < 10) return false;
    const recent = history.slice(-10);
    const maxFitness = Math.max(...recent.map((h) => h.bestFitness));
    const minFitness = Math.min(...recent.map((h) => h.bestFitness));
    return (maxFitness - minFitness) / (maxFitness || 1) < 0.01;
  }

  private findClosestNode(coordinate: Coordinate): RouteNode | null {
    let closest: RouteNode | null = null;
    let minDist = Infinity;
    for (const wp of this.context.waypoints) {
      const dist = CalculationUtils.calculateGreatCircleDistance(coordinate, wp.coordinate);
      if (dist < minDist) {
        closest = wp;
        minDist = dist;
      }
    }
    return closest;
  }

  private async createRoute(path: string[]): Promise<OptimizedRoute> {
    const waypoints: Waypoint[] = [];
    let totalDistance = 0;
    let totalDuration = 0;
    let totalFuelConsumption = 0;
    let totalCost = 0;
    const weatherConditions: WeatherCondition[] = [];

    for (let i = 0; i < path.length; i++) {
      const nodeId = path[i];
      if (!nodeId) throw new Error('Route node id undefined');

      const node = this.context.waypoints.find((w) => w.id === nodeId);
      if (!node) continue;

      if (i > 0) {
        const prevId = path[i - 1];
        if (!prevId) throw new Error('Previous node id undefined');

        const connection = this.graph.get(prevId)?.find((c) => c.to === nodeId);
        if (connection) {
          totalDistance += connection.distance;
          totalDuration += connection.time;
          totalFuelConsumption += connection.fuelConsumption;
          totalCost += connection.cost;
        }
      }

      waypoints.push({
        id: node.id,
        latitude: node.coordinate.latitude,
        longitude: node.coordinate.longitude,
        altitude: node.coordinate.altitude ?? 10000,
        timestamp: new Date(Date.now() + i * 3600000).toISOString(),
        distance: totalDistance,
        fuelRemaining: 100 - (i / path.length) * 20,
        weatherConditions: node.weather ?? undefined,
        airTrafficDensity: node.airTrafficDensity ?? undefined,
        restricted: node.restricted ?? undefined,
      });

      if (node.weather) weatherConditions.push(node.weather);
    }

    const efficiencyMetrics = CalculationUtils.calculateEfficiencyMetrics(
      { totalDistance, totalFuelConsumption, totalDuration, totalCost, waypoints },
      this.context
    );

    return {
      id: `genetic_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`,
      waypoints,
      totalDistance,
      totalDuration,
      totalFuelConsumption,
      totalCost,
      fuelEfficiency: efficiencyMetrics.fuelEfficiency ?? 0,
      timeEfficiency: efficiencyMetrics.timeEfficiency ?? 0,
      costEfficiency: efficiencyMetrics.costEfficiency ?? 0,
      safetyScore: efficiencyMetrics.safetyScore ?? 0,
      weatherConditions: weatherConditions.filter((wc): wc is WeatherCondition => !!wc),
      restrictions: this.getRouteRestrictions(waypoints),
      airTrafficImpact: this.calculateOverallAirTrafficImpact(waypoints),
      confidence: this.calculateConfidence(
        {
          totalDistance,
          totalDuration,
          totalFuelConsumption,
          totalCost,
          safetyScore: efficiencyMetrics.safetyScore,
        },
        []
      ),
      createdAt: new Date().toISOString(),
    };
  }

  private getRouteRestrictions(waypoints: Waypoint[]): string[] {
    const restrictions: string[] = [];
    if (this.context.constraints.avoidWeather) restrictions.push('Weather avoidance enabled');
    if (this.context.constraints.avoidRestrictedAreas) restrictions.push('Restricted areas avoided');
    if (this.context.constraints.preferDirect) restrictions.push('Direct route preference');
    return restrictions;
  }

  private calculateOverallAirTrafficImpact(waypoints: Waypoint[]): number {
    if (waypoints.length === 0) return 0;
    const impacts = waypoints.map((wp) => wp.airTrafficDensity ?? 0);
    return impacts.reduce((sum, val) => sum + val, 0) / impacts.length;
  }

  private calculateConfidence(
    route: {
      totalDistance: number;
      totalDuration: number;
      totalFuelConsumption: number;
      totalCost: number;
      safetyScore?: number;
    },
    _generationHistory: any[] = []
  ): number {
    const safety = route.safetyScore ?? 1;
    const routeConf = Math.min(1, route.totalDistance / 1000 + safety + 1 - route.totalCost / 100000) / 3;
    const geneticConf = 0.8;
    return (routeConf + geneticConf) / 2;
  }
}
